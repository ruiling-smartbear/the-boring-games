import AppKit
import WebKit

// No global keyboard monitor. The cat plays only while its own window has focus.
final class PetPanel: NSPanel {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
}

final class DragHandle: NSView {
    override func mouseDown(with event: NSEvent) { window?.performDrag(with: event) }
    override func draw(_ dirtyRect: NSRect) {
        let rect = NSRect(x: bounds.midX - 25, y: 7, width: 50, height: 5)
        NSColor(calibratedRed: 0.87, green: 0.8, blue: 0.64, alpha: 0.9).setFill()
        NSBezierPath(roundedRect: rect, xRadius: 2, yRadius: 2).fill()
    }
}

final class BundleFiles: NSObject, WKURLSchemeHandler {
    let root: URL
    init(root: URL) { self.root = root.resolvingSymlinksInPath() }
    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url, url.host == "local" else {
            urlSchemeTask.didFailWithError(URLError(.badURL)); return
        }
        let file = root.appendingPathComponent(url.path).standardizedFileURL.resolvingSymlinksInPath()
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let mime = ["html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml"][file.pathExtension] ?? "application/octet-stream"
        urlSchemeTask.didReceive(URLResponse(url: url, mimeType: mime, expectedContentLength: data.count, textEncodingName: "utf-8"))
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }
    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate, NSWindowDelegate {
    var panel: PetPanel!
    var webView: WKWebView!
    var statusItem: NSStatusItem!
    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        let config = WKWebViewConfiguration()
        let root = Bundle.main.resourceURL!.appendingPathComponent("web")
        config.setURLSchemeHandler(BundleFiles(root: root), forURLScheme: "pianocat")
        config.userContentController.add(self, name: "pet")
        config.userContentController.addUserScript(WKUserScript(source: "window.__nativePet=true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.mediaTypesRequiringUserActionForPlayback = []
        panel = PetPanel(contentRect: NSRect(x: 0, y: 0, width: 360, height: 360), styleMask: [.borderless, .resizable], backing: .buffered, defer: false)
        panel.title = "弹琴猫"
        panel.level = .floating
        panel.isFloatingPanel = true
        panel.hidesOnDeactivate = false
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        panel.minSize = NSSize(width: 320, height: 340)
        panel.maxSize = NSSize(width: 540, height: 500)
        panel.delegate = self
        let content = NSView(frame: NSRect(x: 0, y: 0, width: 360, height: 360))
        panel.contentView = content
        webView = WKWebView(frame: NSRect(x: 0, y: 0, width: 360, height: 338), configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.setValue(false, forKey: "drawsBackground")
        webView.navigationDelegate = self
        content.addSubview(webView)
        let drag = DragHandle(frame: NSRect(x: 0, y: 338, width: 360, height: 22))
        drag.autoresizingMask = [.width, .minYMargin]
        content.addSubview(drag)
        if !panel.setFrameUsingName("BoringPianoCat") {
            let frame = NSScreen.main!.visibleFrame
            panel.setFrameOrigin(NSPoint(x: frame.maxX - 380, y: frame.minY + 34))
        }
        panel.setFrameAutosaveName("BoringPianoCat")
        webView.load(URLRequest(url: URL(string: "pianocat://local/piano-pet/index.html")!))
        panel.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        let appMenu = NSMenu()
        let rootItem = NSMenuItem()
        let items = NSMenu()
        items.addItem(withTitle: "退出弹琴猫", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        rootItem.submenu = items; appMenu.addItem(rootItem); NSApp.mainMenu = appMenu
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        statusItem.button?.title = "♫"
        statusItem.button?.toolTip = "弹琴猫 · the boring games"
        let menu = NSMenu()
        menu.addItem(withTitle: "显示 / 隐藏小猫", action: #selector(toggle), keyEquivalent: "")
        menu.addItem(withTitle: "恢复大小", action: #selector(resetSize), keyEquivalent: "")
        menu.addItem(NSMenuItem.separator())
        menu.addItem(withTitle: "退出弹琴猫", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        for item in menu.items where item.action != #selector(NSApplication.terminate(_:)) { item.target = self }
        statusItem.menu = menu
    }
    @objc func toggle() {
        if panel.isVisible { panel.orderOut(nil) } else { panel.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true) }
    }
    @objc func resetSize() { panel.setContentSize(NSSize(width: 360, height: 360)); panel.makeKeyAndOrderFront(nil) }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "pet", let action = message.body as? String, action == "quit" else { return }
        NSApp.terminate(nil)
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url, url.scheme != "pianocat" {
            if url.scheme == "https" { NSWorkspace.shared.open(url) }
            decisionHandler(.cancel)
        } else { decisionHandler(.allow) }
    }
    func windowWillClose(_ notification: Notification) { NSApp.terminate(nil) }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
