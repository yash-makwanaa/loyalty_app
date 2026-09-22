package com.playcent.casho


data class Event(val connectUrl: String,
                 val actionJs: String?,
                 val scraper: Scraper?,
                 val interceptor: ArrayList<Interceptor>,
                 var maxActionCount: Int,
                 val userAgent: String?,
                 val isGlobalExit: Boolean,
                 val headers: Map<String, String>)

data class Scraper (var scrapeJs: String, val resEndPoint: String)
data class Interceptor(val api: String,
                       val attributesToCapture: ArrayList<Attribute>,
                       val httpMethod: String,
                       val resEndPoint: String,
                       val checkStop: String?,
                       val cookieFor: String?,
                       val responseType: String?)


data class Attribute(val attribute: String, val responseKey: String)
