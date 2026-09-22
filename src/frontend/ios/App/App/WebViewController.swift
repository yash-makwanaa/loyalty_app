//
//  WebViewController.swift
//  App
//
//  Created by Arjav on 18/10/23.
//

import Foundation
import Capacitor
import Lottie

public final class WebViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler, WKHTTPCookieStoreObserver {
    
    var webView: WKWebView? = nil
    var eventsStr: String? = nil
    var platformStr: String? = nil
    var totalActionCount = 0
    var cookieStr = ""

    @IBOutlet weak var loaderView: UIView? = nil
    @IBOutlet weak var progressBar: UIProgressView? = nil
    @IBOutlet weak var progressLabel: UILabel? = nil
    @IBOutlet weak var platformText: UILabel? = nil
    @IBOutlet weak var loaderLottieView: LottieAnimationView? = nil
    
    
    public override func viewDidLoad() {
        WKWebsiteDataStore.default().httpCookieStore.add(self)
        self._setPlatformDetails()
        let controller = WKUserContentController()
        let config = WKWebViewConfiguration()
        let preferences = WKPreferences()
        preferences.javaScriptEnabled = true
        config.preferences = preferences
        
        if #available(iOS 14.0, *) {
            config.defaultWebpagePreferences.allowsContentJavaScript = true
        }
        
        config.userContentController = controller
        config.userContentController.add(self, name: "onElementFound")
        config.userContentController.add(self, name: "onStartScraping")
        config.userContentController.add(self, name: "onEventInProgress")
        config.userContentController.add(self, name: "onElementFoundWithPreviousData")
        config.userContentController.add(self, name: "onStopScraping")
        config.userContentController.add(self, name: "onProgress")
        
        self.webView = WKWebView(frame: CGRect(x: self.view.frame.origin.x, y: self.view.frame.origin.y + 60, width: self.view.frame.size.width, height: self.view.frame.size.height - 60), configuration: config)
        self.webView?.navigationDelegate =  self
        if let webView = self.webView, let loaderView = self.loaderView{
            self.view.insertSubview(webView, belowSubview: loaderView)
            
#if DEBUG
            if #available(macOS 13.3, iOS 16.4, tvOS 16.4, *) {
                DispatchQueue.main.asyncAfter(deadline: .now() + 5.0) {
                    webView.isInspectable = true
                }
            }
#endif
        }
        
        self.loadEvents()
    }
    
    public func cookiesDidChange(in cookieStore: WKHTTPCookieStore) {
        var cookieStr = ""
        
        // We need to get the cookies on didFinish since
        self.webView?.configuration.websiteDataStore.httpCookieStore.getAllCookies { cookies in
            if let interceptors = EventQueue.shared.peek()?.interceptor {
                // Loop over interceptors for the current event
                for interceptor in interceptors {
                    // Get the domains string from interceptor
                    if let cookiesFor = interceptor.cookieFor?.split(separator: ",") {
                        // Loop over all the domains in the interceptor
                        for cookieFor in cookiesFor {
                            // Loop over all the cookies in the websiteDataStore
                            for cookie in cookies {
                                if (cookie.domain == String(cookieFor)) {
                                    cookieStr = "\(cookie.name)=\(cookie.value);\(cookieStr)"
                                }
                            }
                        }
                    }
                }
            }
            if (cookieStr.count > 2) {
                cookieStr = String(cookieStr.prefix(cookieStr.count - 2))
                // Only if the cookie string is not empty, assign it to the global cookie string.
                if !cookieStr.isEmpty {
                    self.cookieStr = cookieStr
                }
            }
        }
    }
    
    public func loadEvents() {
        // Get the list of event from event str
        if let data = eventsStr?.data(using: .utf8) {
            do {
                let events = try JSONDecoder().decode(Array<Event>.self, from: data)
                for event in events {
                    self.totalActionCount = self.totalActionCount + event.maxActionCount
                    EventQueue.shared.enqueue(event: event)
                }
            } catch let err {
                print(err)
            }
        }
        if (EventQueue.shared.peek() == nil) {
            self._dismissWith100Progress()
        }
        
        if (EventQueue.shared.hasInterceptor) {
            let scripts = self.webView?.configuration.userContentController.userScripts
            if scripts?.isEmpty == true  {
                self.addUserScriptToUserContentController()
            }
        }
        
        self.loadCurrentEvent()
    }
    
    public override func viewDidLayoutSubviews() {
        let window = UIApplication.shared.windows.first
        let topPadding = window?.safeAreaInsets.top ?? 0
        let bottomPadding = window?.safeAreaInsets.bottom ?? 0

        self.webView?.frame =  CGRect(x: self.view.frame.origin.x, y: self.view.frame.origin.y + topPadding + 50, width: self.view.frame.size.width, height: self.view.frame.size.height - topPadding - bottomPadding - 50)
    }
    
    public func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if let currentEvent = EventQueue.shared.peek() {
            
            if (currentEvent.scraper != nil) {
                self.scrapJS(event: currentEvent)
                
            } else if (currentEvent.actionJs != nil){
                self.actionJS(event: currentEvent)
            }
            
            if let url = self.webView?.url?.absoluteString, URL(string: url)?.host != URL(string: currentEvent.url)?.host {
                self.loaderView?.isHidden = true
            }
        }
    }
    
    public func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        
        if let interceptors = EventQueue.shared.peek()?.interceptor {
            for interceptor in interceptors {
                if let url = navigationAction.request.url, let httpMethod = navigationAction.request.httpMethod, url.absoluteString.contains(interceptor.api), httpMethod == interceptor.httpMethod {
                    if (interceptor.responseType?.lowercased() == "blob") {
                        let fileName = url.lastPathComponent
                        var urlRequest = URLRequest(url: url)
                        urlRequest.httpMethod = navigationAction.request.httpMethod
                        urlRequest.allHTTPHeaderFields = navigationAction.request.allHTTPHeaderFields
                        urlRequest.setValue(self.cookieStr, forHTTPHeaderField: "Cookie")
                        
                        URLSession.shared.dataTask(with: urlRequest) { (data, response, error) in
                            // Error handling...
                            guard let data = data else { return }
                            let fileData = NSData(data: data)
                            DispatchQueue.main.async {
                                let cachesDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first!
                                let fileUrl = cachesDir.appendingPathComponent(fileName)
                                
                                do {
                                    try fileData.write(toFile: fileUrl.path, options: .atomic)
                                    self.resolveData(response: fileName, event: EventQueue.shared.peek())
                                    self.checkEventQueue()
                                } catch {
                                    print("File wasn't saved to cachesDirectory")
                                }
                            }
                        }.resume()
                        decisionHandler(.cancel)
                        return
                    }
                }
            }
        }
        decisionHandler(.allow)
    }
    
    deinit {
        self.webView = nil
    }
    
    public override func viewWillDisappear(_ animated: Bool) {
        self.webView?.stopLoading()
        self.webView?.configuration.userContentController.removeAllUserScripts()
        
        // Clear the event queue when the window is closed.
        while ( EventQueue.shared.peek() != nil) {
            let _ = EventQueue.shared.dequeue()
        }
        
        if #available(iOS 14.0, *) {
            self.webView?.configuration.userContentController.removeAllScriptMessageHandlers()
        }
    }
    
    private func loadCurrentEvent() {
        // Take the current event, set the user agent and load it's URL
        if let currentEvent = EventQueue.shared.peek() {
            if let userAgent = currentEvent.userAgent {
                self.webView?.customUserAgent = userAgent
            }
            
            if let url = URL(string: currentEvent.url)  {
                var request = URLRequest(url: url)
                
                if let headers = currentEvent.headers {
                    for key in headers.keys {
                        request.setValue(headers[key], forHTTPHeaderField: key)
                    }
                }
                
                self.webView?.load(request)
            }
        }
    }
    
    private func scrapJS(event: Event) {
        if let scrapeJs = event.scraper?.scrapeJs {
            self.webView?.evaluateJavaScript(scrapeJs, completionHandler: { scrapResponse, err in
                if scrapResponse is String && scrapResponse as! String == "await" {
                    // Do nothing
                }
                else {
                    self.checkEventQueue()
                }
            })
        }
    }
    
    
    
    private func resolveData(response: String, event: Event?, endOfScrape: Bool = false, status: String = "completed") {
        // Convert the data to JSObject
        var jobject = JSObject()
        jobject.updateValue(response, forKey: "data")
        jobject.updateValue(endOfScrape, forKey: "endOfScrape")
        
        var eventJObject = JSObject()
        if let event = event {
            eventJObject.updateValue(event.url, forKey: "connect_url")
            if let actionJs = event.actionJs {
                eventJObject.updateValue(actionJs, forKey: "action_js")
            }
            if let scraper = event.scraper {
                var scraperJObject = JSObject()
                
                scraperJObject.updateValue(scraper.scrapeJs, forKey: "scrape_js")
                scraperJObject.updateValue(scraper.resEndpoint, forKey:"res_endpoint")
                eventJObject.updateValue(scraperJObject, forKey: "scraper")
            }
            
            if ((event.interceptor?.count ?? 0) > 0) {
                var interceptorJArray = JSArray()
                var interceptorJObject = JSObject()
                if let interceptor = event.interceptor {
                    for interceptorItem in interceptor {
                        interceptorJObject.updateValue(interceptorItem.api, forKey: "api")
                        if let checkStop = interceptorItem.checkStop {
                            interceptorJObject.updateValue(checkStop, forKey: "check_stop")
                        }
                        
                        interceptorJObject.updateValue(interceptorItem.resEndpoint, forKey: "res_endpoint")
                        
                        interceptorJObject.updateValue(interceptorItem.httpMethod, forKey: "http_method")
                        if let responseType = interceptorItem.responseType {
                            interceptorJObject.updateValue(responseType, forKey: "response_type")
                        }
                        
                        if let cookieFor = interceptorItem.cookieFor {
                            interceptorJObject.updateValue(cookieFor, forKey: "cookie_for")
                        }
                        interceptorJArray.append(interceptorJObject)
                    }
                }
                
                eventJObject.updateValue(interceptorJArray, forKey: "interceptor")
            }
            eventJObject.updateValue(event.maxActionCount, forKey: "max_action_count")
            if let userAgent = event.userAgent {
                eventJObject.updateValue(userAgent, forKey: "user_agent")
            }
            if let isGlobalExit = event.isGlobalExit {
                eventJObject.updateValue(isGlobalExit, forKey: "is_global_exit")
            }
        }
        jobject.updateValue(eventJObject, forKey: "event")
        jobject.updateValue(status, forKey: "status")
        
        // Send the data back to Angular
        PluginSingleton.shared.webViewPlugin?.resolve(jobject)
    }
    
    private func actionJS(event: Event) {
        if let actionJs = event.actionJs {
            // Evaluate action JS.
            DispatchQueue.main.async {
                self.webView?.evaluateJavaScript(actionJs, completionHandler: { actionResponse, err in
                    if actionResponse is String && actionResponse as! String == "true" {
                        // Process the Response
                        self.actionResponse(event: event)
                    } else  if actionResponse is String && actionResponse as! String == "await" {
                        // Do Nothing
                    } else {
                        // Remove the event since the JS evaluation wasn't successful and check for the next event
                        self.checkEventQueue()
                    }
                })
            }
        } else {
            self.checkEventQueue()
        }
    }
    
    private func actionResponse(event: Event) {
        if (event.maxActionCount <= 1) {
            // If the max count has reached, check for the next event
            self.checkEventQueue()
        } else {
            // If the max count hasn't reached, reduce the count by 1
            EventQueue.shared.peek()?.maxActionCount = EventQueue.shared.peek()?.maxActionCount ?? 1 - 1
        }
    }
    
    private func checkEventQueue() {
        
        // Remove the last event
        let removedEvent = EventQueue.shared.dequeue()
        
        if (EventQueue.shared.peek() == nil) {
            self.resolveData(response: "", event: removedEvent, endOfScrape: true)
            
            if let isGlobalExit = removedEvent?.isGlobalExit, isGlobalExit {
                // If the event queue is empty pop the web view activity
                self._dismissWith100Progress()
            }
        } else {
            // Else load the current event
            self.loadCurrentEvent()
        }
    }
    
    // MARK: - Add User script
    private func addUserScriptToUserContentController() {
        if let jsURL = Bundle.main.url(forResource: "requestsHandler", withExtension: "js") {
            do {
                let jsHandler = try String(contentsOf: jsURL)
                let ajaxHandler = WKUserScript(source: jsHandler, injectionTime: .atDocumentStart, forMainFrameOnly: false)
                self.webView?.configuration.userContentController.add(self, name: "onRequestIntercepted")
                self.webView?.configuration.userContentController.addUserScript(ajaxHandler)
            } catch {
                
            }
        }
    }
    
    
    @IBAction func cancelProcess(_ sender: Any) {
        self.navigationController?.popViewController(animated: true)
    }
    
    // MARK: - WKUserController
    public func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "onEventInProgress" {
            self.resolveData(response: "", event: EventQueue.shared.peek(), endOfScrape: false, status: "ongoing")
            self.checkEventQueue()
        }
        else if message.name == "onRequestIntercepted" {
            if let currentEvent = EventQueue.shared.peek(), let data = String(describing:message.body).data(using: .utf8) {
                do {
                    let parsedMessage = try JSONSerialization.jsonObject(with: data) as! [String:Any]
                    currentEvent.interceptor?.forEach{ interceptor in
                        do {
                            if let url = parsedMessage["url"] as? String, url.contains(interceptor.api), let str = parsedMessage["response"], let responseData = String(describing: str).data(using: .utf8) {
                                
                                var responseObject: [String: Any] = [:]
                                var jObject = try JSONSerialization.jsonObject(with: responseData)
                                
                                interceptor.attributesToCapture.forEach { attribute in
                                    let attributeKeys = attribute.attribute.components(separatedBy: ".")
                                    attributeKeys.forEach { key in
                                        if let obj = jObject as? [String: Any], let val = obj[key] {
                                            jObject = val
                                        }
                                    }
                                    
                                    responseObject.updateValue(jObject, forKey: attribute.responseKey)
                                }
                                
                                do {
                                    let jsonData = try JSONSerialization.data(withJSONObject: responseObject)
                                    if let responseStr = String(data: jsonData, encoding: .utf8) {
                                        if let checkStop = interceptor.checkStop, !checkStop.isEmpty, String(describing: str).contains(checkStop), EventQueue.shared.peek()?.isGlobalExit ?? false {
                                            self._onElementFoundWithPreviousData(scrapResponse: responseStr)
                                        }else if let checkStop = interceptor.checkStop, !checkStop.isEmpty, String(describing: str).contains(checkStop) {
                                            
                                            if let event = EventQueue.shared.peek() {
                                                resolveData(response: responseStr, event: event)
                                            }
                                            incrementActionCompletedCount()
                                            checkEventQueue()
                                            
                                        } else {
                                            _onElementFound(scrapResponse: responseStr)
                                        }
                                    }
                                } catch { }
                            }
                        } catch { }
                    }
                    
                } catch  { }
            }
        }
        else if message.name == "onElementFoundWithPreviousData" {
            self._onElementFoundWithPreviousData(scrapResponse: message.body as? String)
        }
        else if message.name == "onElementFound" {
            _onElementFound(scrapResponse: message.body as! String)
        } else if message.name == "onStartScraping" {
            self.loaderView?.isHidden = false
        } else if message.name == "onProgress" {
            if let progress = Float(String(describing:message.body)) {
                self.updateProgress(progress: progress)
            }            
        }
    }
    
    private func _onElementFound(scrapResponse: String) {
        self.incrementActionCompletedCount()
        
        self.resolveData(response: scrapResponse, event: EventQueue.shared.peek(), endOfScrape: false)
        
        // Perform the action JS
        if let currentEvent = EventQueue.shared.peek() {
            self.actionJS(event: currentEvent)
        }
    }
    
    private func _onElementFoundWithPreviousData(scrapResponse: String?) {
        var lastEvent = EventQueue.shared.peek()
        if let response = scrapResponse, !response.isEmpty {
            self.resolveData(response: response, event: lastEvent, endOfScrape: false)
        }
        // Remove all the pending events
        while (EventQueue.shared.peek() != nil) {
            // Do nothing
            lastEvent = EventQueue.shared.dequeue()
        }
        
        // Return to the previous screen
        self.resolveData(response: "", event: lastEvent, endOfScrape: true)
        
        // If the event queue is empty pop the web view activity
        self._dismissWith100Progress()
    }
    
    private func _setPlatformDetails() {
        self.loaderLottieView?.play()
        self.loaderLottieView?.loopMode = .loop
        
        self.platformText?.layer.masksToBounds = true
        self.platformText?.layer.cornerRadius = 20.0
        self.progressLabel?.text = "0% Complete"
        
        if let data = self.platformStr?.data(using: .utf8) {
            do {
                let platform = try JSONDecoder().decode(Platform.self, from: data)
                self.platformText?.text = "Stay in the app while \(platform.displayName) is doing it's thing"
            } catch let err {
                print(err)
            }
        }
    }
    
    private func _dismissWith100Progress() {
        self.progressBar?.setProgress(1, animated: true)
        self.progressLabel?.text = "100% Complete"
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            self.navigationController?.popViewController(animated: true)
        }
    }
    
    private func incrementActionCompletedCount() {
        let progress = 1.0 / Float(self.totalActionCount)
        let updatedProgress = (self.progressBar?.progress ?? 0) + progress
        updateProgress(progress: updatedProgress)
    }
    
    private func updateProgress(progress: Float) {
        if (progress > (self.progressBar?.progress ?? 0) && progress < 100) {
            self.progressBar?.progress = progress
            self.progressLabel?.text = "\(Int(progress * 100))% Complete"
        }
    }
}
