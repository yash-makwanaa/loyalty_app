//
//  Event.swift
//  App
//
//  Created by Arjav on 17/10/23.
//

import Foundation


class Event: Decodable {
    let url: String
    var maxActionCount: Int
    let actionJs: String?
    let scraper: Scraper?
    let interceptor: Array<Interceptor>?
    let userAgent: String?
    let isGlobalExit: Bool?
    let headers: Dictionary<String, String>?
    
    enum CodingKeys: String, CodingKey {
        case url = "connect_url"
        case maxActionCount = "max_action_count"
        case actionJS = "action_js"
        case scraper = "scraper"
        case interceptor = "interceptor"
        case userAgent = "user_agent"
        case isGlobalExit = "is_global_exit"
        case headers = "headers"
    }

    
    init(url: String, maxActionCount: Int, actionJs: String?, scraper: Scraper?, interceptor: Array<Interceptor>, userAgent: String, isGlobalExit: Bool, headers: Dictionary<String, String>?) {
        self.url = url
        self.maxActionCount = maxActionCount
        self.scraper = scraper
        self.interceptor = interceptor
        self.userAgent = userAgent
        self.actionJs = actionJs
        self.isGlobalExit = isGlobalExit
        self.headers = headers
    }
    
    required init(from decoder:Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        self.url = try values.decode(String.self, forKey: .url)
        self.maxActionCount = try values.decode(Int.self, forKey: .maxActionCount)
        self.actionJs = try values.decodeIfPresent(String.self, forKey: .actionJS)
        self.scraper = try values.decodeIfPresent(Scraper.self, forKey: .scraper)
        self.interceptor = try values.decodeIfPresent(Array<Interceptor>.self, forKey: .interceptor)
        self.userAgent = try values.decodeIfPresent(String.self, forKey: .userAgent)
        self.isGlobalExit = try values.decodeIfPresent(Bool.self, forKey: .isGlobalExit)
        self.headers = try values.decodeIfPresent(Dictionary<String, String>.self, forKey: .headers)
    }
}


class Scraper: Decodable{
  let scrapeJs: String
  let resEndpoint: String
    
    init(scrapeJs: String, resEndpoint: String) {
        self.scrapeJs = scrapeJs
        self.resEndpoint = resEndpoint
    }
    
    enum CodingKeys: String, CodingKey {
        case scrapeJs = "scrape_js"
        case resEndpoint = "res_endpoint"
    }
    
    required init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        self.scrapeJs = try values.decode(String.self, forKey: .scrapeJs)
        self.resEndpoint = try values.decode(String.self, forKey: .resEndpoint)
    }

}


class Interceptor: Decodable {
    let api: String
    let attributesToCapture: Array<Attribute>
    let httpMethod: String
    let resEndpoint: String
    let checkStop: String?
    let cookieFor: String?
    let responseType: String?
    
    init(api: String, attributesToCapture: Array<Attribute>, httpMethod: String, resEndpoint: String, checkStop: String?, cookieFor: String?, responseType: String?) {
        self.api = api
        self.attributesToCapture = attributesToCapture
        self.httpMethod = httpMethod
        self.resEndpoint = resEndpoint
        self.checkStop = checkStop
        self.cookieFor = cookieFor
        self.responseType = responseType
    }
    
    enum CodingKeys: String, CodingKey {
        case api = "api"
        case attributesToCapture = "attributes_to_capture"
        case httpMethod = "http_method"
        case resEndpoint = "res_endpoint"
        case checkStop = "check_stop"
        case cookieFor = "cookie_for"
        case responseType = "response_type"
    }
    
    required init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        self.api = try values.decode(String.self, forKey: .api)
        self.attributesToCapture = try values.decode(Array<Attribute>.self, forKey: .attributesToCapture)
        self.httpMethod = try values.decode(String.self, forKey: .httpMethod)
        self.resEndpoint = try values.decode(String.self, forKey: .resEndpoint)
        self.checkStop = try values.decodeIfPresent(String.self, forKey: .checkStop)
        self.cookieFor = try values.decodeIfPresent(String.self, forKey: .cookieFor)
        self.responseType = try values.decodeIfPresent(String.self, forKey: .responseType)
    }
}

class Attribute: Decodable {
    let attribute: String
    let responseKey: String
    
    init(attribute: String, responseKey: String) {
        self.attribute = attribute
        self.responseKey = responseKey
    }
    
    enum CodingKeys: String, CodingKey {
        case attribute = "attribute"
        case responseKey = "response_key"
    }
    
    required init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        self.attribute = try values.decode(String.self, forKey: .attribute)
        self.responseKey = try values.decode(String.self, forKey: .responseKey)
    }
}
