import Capacitor
import UIKit
import WebKit

final class SportAppBridgeViewController: CAPBridgeViewController {
    override func router() -> Router {
        SportAppRouter()
    }

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(SportAppYouTubePlugin())
    }
}

private struct SportAppRouter: Router {
    var basePath = ""

    func route(for path: String) -> String {
        let components = path.split(separator: "/")
        guard !components.contains("..") else { return basePath + "/404.html" }
        guard !components.isEmpty else { return basePath + "/index.html" }
        let asset = basePath + "/" + components.joined(separator: "/")
        if !(path as NSString).pathExtension.isEmpty { return asset }
        for candidate in [asset + ".html", asset + "/index.html"] {
            if FileManager.default.fileExists(atPath: candidate) { return candidate }
        }
        return basePath + "/404.html"
    }
}

@objc(SportAppYouTubePlugin)
final class SportAppYouTubePlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier: String = "SportAppYouTubePlugin"
    let jsName: String = "SportAppYouTube"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise)
    ]

    @objc func open(_ call: CAPPluginCall) {
        guard
            let id = call.getString("videoId"),
            id.utf8.count == 11,
            id.range(of: #"^[A-Za-z0-9_-]{11}$"#, options: .regularExpression) != nil,
            let bundleID = Bundle.main.bundleIdentifier,
            let identity = URL(string: "https://\(bundleID.lowercased())/"),
            let appLocation = bridge?.config.appLocation,
            let html = try? String(contentsOf: appLocation.appendingPathComponent("youtube-player.html"), encoding: .utf8)
        else {
            call.reject("YouTube player assets or app identity are unavailable")
            return
        }

        DispatchQueue.main.async { [weak self] in
            guard let presenter = self?.bridge?.viewController, presenter.presentedViewController == nil else {
                call.reject("YouTube player cannot be presented")
                return
            }
            let player = YouTubePlayerController(videoId: id, identity: identity, html: html, labels: call)
            let navigation = UINavigationController(rootViewController: player)
            navigation.modalPresentationStyle = .fullScreen
            presenter.present(navigation, animated: true) { call.resolve() }
        }
    }
}

private final class YouTubePlayerController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private let videoId: String
    private let identity: URL
    private let html: String
    private let language: String
    private let closeText: String
    private let loadingText: String
    private let errorText: String
    private let retryText: String
    private let externalText: String
    private let status = UILabel()
    private let retry = UIButton(type: .system)
    private let scroll = UIScrollView()
    private var webView: WKWebView?
    private var content: UIStackView?

    init(videoId: String, identity: URL, html: String, labels: CAPPluginCall) {
        self.videoId = videoId
        self.identity = identity
        self.html = html
        language = labels.getString("language") == "ru" ? "ru" : "en"
        closeText = labels.getString("close") ?? "Close"
        loadingText = labels.getString("loading") ?? "Loading video…"
        errorText = labels.getString("error") ?? "Could not load the video."
        retryText = labels.getString("retry") ?? "Retry video"
        externalText = labels.getString("external") ?? "Open in YouTube"
        super.init(nibName: nil, bundle: nil)
        title = labels.getString("title") ?? "YouTube"
    }

    required init?(coder: NSCoder) { return nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        navigationItem.leftBarButtonItem = UIBarButtonItem(
            title: closeText, style: .plain, target: self, action: #selector(closePlayer)
        )
        navigationItem.rightBarButtonItem = UIBarButtonItem(
            title: externalText, style: .plain, target: self, action: #selector(openExternally)
        )
        status.numberOfLines = 0
        status.textAlignment = .center
        status.font = .preferredFont(forTextStyle: .body)
        status.adjustsFontForContentSizeCategory = true
        retry.setTitle(retryText, for: .normal)
        retry.addTarget(self, action: #selector(loadPlayer), for: .touchUpInside)
        scroll.contentInsetAdjustmentBehavior = .never
        scroll.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(scroll)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            scroll.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            scroll.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            scroll.topAnchor.constraint(equalTo: safe.topAnchor),
            scroll.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
        ])
        loadPlayer()
    }

    @objc private func loadPlayer() {
        removeWebView()
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.websiteDataStore = .nonPersistent()
        // The only interpolated values are an allowlisted video ID and a fixed language code.
        config.userContentController.addUserScript(WKUserScript(
            source: "window.sportAppVideoId='\(videoId)';window.sportAppVideoLanguage='\(language)';",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        ))
        config.userContentController.add(self, name: "sportAppYouTube")
        let player = WKWebView(frame: .zero, configuration: config)
        #if DEBUG
        if #available(iOS 16.4, *) { player.isInspectable = true }
        #endif
        player.navigationDelegate = self
        player.scrollView.isScrollEnabled = false
        status.text = loadingText
        retry.isHidden = true

        let content = UIStackView(arrangedSubviews: [player, status, retry])
        content.axis = .vertical
        content.spacing = 12
        content.translatesAutoresizingMaskIntoConstraints = false
        scroll.addSubview(content)
        let layout = scroll.contentLayoutGuide
        let aspect = player.heightAnchor.constraint(equalTo: player.widthAnchor, multiplier: 9.0 / 16.0)
        aspect.priority = .defaultHigh
        NSLayoutConstraint.activate([
            content.leadingAnchor.constraint(equalTo: layout.leadingAnchor, constant: 12),
            content.trailingAnchor.constraint(equalTo: layout.trailingAnchor, constant: -12),
            content.topAnchor.constraint(equalTo: layout.topAnchor, constant: 8),
            content.bottomAnchor.constraint(equalTo: layout.bottomAnchor, constant: -8),
            content.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, constant: -24),
            player.heightAnchor.constraint(greaterThanOrEqualToConstant: 200),
            retry.heightAnchor.constraint(greaterThanOrEqualToConstant: 44),
            aspect,
        ])
        webView = player
        self.content = content
        // Google requires the app's HTTPS identity as baseURL for bundled WebView HTML.
        player.loadHTMLString(html, baseURL: identity)
    }

    private func removeWebView() {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "sportAppYouTube")
        webView?.stopLoading()
        content?.removeFromSuperview()
        content = nil
        webView = nil
    }

    @objc private func closePlayer() {
        removeWebView()
        dismiss(animated: true)
    }

    @objc private func openExternally() {
        guard let url = URL(string: "https://www.youtube.com/watch?v=\(videoId)") else { return }
        UIApplication.shared.open(url)
    }

    private func showError(_ code: Int? = nil) {
        #if DEBUG
        if let code { NSLog("Sport-App YouTube player error %d", code) }
        #endif
        status.text = errorText
        retry.isHidden = false
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, controller === webView?.configuration.userContentController,
              let data = message.body as? [String: Any] else { return }
        switch data["type"] as? String {
        case "ready":
            status.text = nil
        case "error":
            showError(data["code"] as? Int)
        default:
            break
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if webView === self.webView { showError() }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        if webView === self.webView { showError() }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.targetFrame?.isMainFrame == false || action.request.url == identity
            || action.request.url?.absoluteString == "about:blank" {
            decisionHandler(.allow)
            return
        }
        if action.navigationType == .linkActivated, let url = action.request.url, url.scheme == "https",
           ["youtube.com", "www.youtube.com", "youtu.be"].contains(url.host ?? "") {
            UIApplication.shared.open(url)
        }
        decisionHandler(.cancel)
    }
}
