//
//  PluginSingleton.swift
//  App
//
//  Created by Arjav on 18/10/23.
//

import Foundation
import Capacitor

class PluginSingleton {
    var webViewPlugin: CAPPluginCall? = nil
    static let shared = PluginSingleton()
        
    //Initializer access level change now
    private init(){}
}
