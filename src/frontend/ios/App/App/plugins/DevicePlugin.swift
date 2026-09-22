//
//  DevicePlugin.swift
//  App
//
//  Created by Arjav on 17/10/23.
//

import Foundation
import Capacitor


@objc(CashoDevice)
class CashoDevice : CAPPlugin, CAPBridgedPlugin {
    var identifier: String = "CashoDevice"
    
    var jsName: String = "CashoDevice"
    
    var pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getDeviceInfo", returnType: CAPPluginReturnPromise)
    ]
    

  @objc func getDeviceInfo(_ call: CAPPluginCall) {
//    val manager = context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
//    val carrierName = manager.networkOperatorName
//
    var jobject = JSObject()
    jobject.updateValue("iOS", forKey: "carrier")
    call.resolve(jobject);
  }

}

