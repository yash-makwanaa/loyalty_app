//
//  OAuth2WebViewPlugin.swift
//  App
//
//  Created by Arjav on 13/01/24.
//

import Foundation
import Capacitor
import AuthenticationServices


@objc(OAuthWebViewPlugin)
class OAuthWebViewPlugin : CAPPlugin, CAPBridgedPlugin, ASWebAuthenticationPresentationContextProviding {
    
    var identifier: String = "OAuthWebViewPlugin"
    
    var jsName: String = "OAuthWebViewPlugin"
    
    var pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnCallback)
    ]
    
    @objc func show(_ call: CAPPluginCall) {
        let oauthUrl = call.getString("oauthUrl") ?? ""
        
        
        if let oauthUrlObj = URL(string: oauthUrl) {
            let scheme = "casho"
            
            
            // Initialize the session.
            let session = ASWebAuthenticationSession(url: oauthUrlObj, callbackURLScheme: scheme)
            { callbackURL, error in
                
                // Handle the callback.
                if let url = callbackURL?.absoluteString {
                    // Convert the data to JSObject
                    var jobject = JSObject()
                    jobject.updateValue(url, forKey: "data")
                    
                    // Send the data back to Angular
                    PluginSingleton.shared.webViewPlugin?.resolve(jobject)
                }
                
            }
            
            session.presentationContextProvider = self
            session.start()
        }
        
        call.keepAlive = true
        PluginSingleton.shared.webViewPlugin = call
    }
    
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        let appDelegate = UIApplication.shared.delegate as! AppDelegate
        return appDelegate.window!.rootViewController!.view.window!
    }

}
