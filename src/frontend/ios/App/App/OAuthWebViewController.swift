//
//  OAuthWebViewController.swift
//  App
//
//  Created by Arjav on 13/01/24.
//

// THE CONTROLLER IS DEPRECATED. IT WILL BE REMOVED ONCE THE OAUTH FLOWS ARE TESTED.
// OAUTH FLOW IS HANDLED BY ASWebAuthenticationSession IN OAUTHWEBVIEWPLUGIN ITSELF.

import Foundation
import Capacitor


public final class OAuthWebViewController: UIViewController, WKNavigationDelegate {
    
    @IBOutlet weak var webView: WKWebView!
    
    var oauthUrl: String? = nil
    var redirectUrl: String? = nil
    
    public override func viewDidLoad() {
        self.webView.navigationDelegate = self;
        if #available(iOS 16.4, *) {
            self.webView.isInspectable = true
        } else {
            // Fallback on earlier versions
        };

        self.webView.configuration.preferences.javaScriptEnabled = true
        if let oAuthUrlStr = self.oauthUrl, let oauthUrl = URL(string: oAuthUrlStr) {
            let request = URLRequest(url: oauthUrl)
            self.webView?.load(request)
        }
    }
    
    public func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // Match the redirect URI. On finish resolve the method.
        if let redirectUrl = self.redirectUrl, let url = webView.url?.absoluteString, url.contains(redirectUrl) {
            self.resolveData(response: url)
            self.dismiss(animated: true)
        }

    }

    
    private func resolveData(response: String) {
        // Convert the data to JSObject
        var jobject = JSObject()
        jobject.updateValue(response, forKey: "data")
        
        // Send the data back to Angular
        PluginSingleton.shared.webViewPlugin?.resolve(jobject)
    }
    
}
