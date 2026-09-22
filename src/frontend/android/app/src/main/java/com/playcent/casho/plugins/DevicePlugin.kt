package com.playcent.casho.plugins

import android.content.Context
import android.telephony.TelephonyManager
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin


@CapacitorPlugin(name = "CashoDevice")
open class Device : Plugin() {

  @PluginMethod()
  open fun getDeviceInfo(call: PluginCall) {
    val manager = context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
    val carrierName = manager.networkOperatorName

    val jobject = JSObject()
    jobject.put("carrier", carrierName);
    call.resolve(jobject);
  }

}





