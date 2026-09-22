//
//  WebViewPlugin.swift
//  App
//
//  Created by Arjav on 17/10/23.
//

import Foundation
import Capacitor



@objc(WebViewPlugin)
class CashoWebView : CAPPlugin, CAPBridgedPlugin {
    
    var identifier: String = "CashoWebView"
    
    var jsName: String = "CashoWebView"
    
    var pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnCallback)
    ]
    
    @objc func show(_ call: CAPPluginCall) {
        let eventsStr = call.getString("events") ?? ""
        let platformStr = call.getString("platform") ?? ""
        
        DispatchQueue.main.async {
            let appDelegate = UIApplication.shared.delegate as! AppDelegate
            
            if let vc = appDelegate.window?.rootViewController as? UINavigationController {
                if (vc.visibleViewController != nil && vc.visibleViewController is WebViewController) {
                    let webViewController = vc.visibleViewController as! WebViewController
                    webViewController.eventsStr = eventsStr
                    webViewController.platformStr = platformStr
                    webViewController.loadEvents()
                } else {
                    let webViewController = UIStoryboard.init(name: "Main", bundle: Bundle.main).instantiateViewController(identifier: "WebViewController") as! WebViewController
                    webViewController.eventsStr = eventsStr
                    webViewController.platformStr = platformStr
                    vc.pushViewController(webViewController, animated: true)
                }
            }
        }
        
        call.keepAlive = true
        PluginSingleton.shared.webViewPlugin = call
    }
    
}
