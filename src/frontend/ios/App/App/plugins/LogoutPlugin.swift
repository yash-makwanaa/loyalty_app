//
//  LogoutPlugin.swift
//  App
//
//  Created by Arjav on 24/01/24.
//

import Foundation
import Capacitor


@objc(LogoutPlugin)
class LogoutPlugin : CAPPlugin, CAPBridgedPlugin {
    
    var identifier: String = "LogoutPlugin"
    
    var jsName: String = "LogoutPlugin"
    
    var pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "logout", returnType: CAPPluginReturnNone)
    ]
    
    @objc func logout(_ call: CAPPluginCall) {
       
        // Delete all the data store entries
        DispatchQueue.main.async {
            let dataStore = WKWebsiteDataStore.default()
            dataStore.fetchDataRecords(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes()) { records in
                dataStore.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), for: records) { }
            }
        }

        
        // Remove all cache
        URLCache.shared.removeAllCachedResponses()

        // Delete any associated cookies
        if let cookies = HTTPCookieStorage.shared.cookies {
            for cookie in cookies {
                HTTPCookieStorage.shared.deleteCookie(cookie)
            }
        }
    }
}
