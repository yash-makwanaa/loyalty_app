//
//  Platform.swift
//  App
//
//  Created by Arjav on 18/10/23.
//

import Foundation

class Platform: Decodable {
    let icon: String
    let displayName: String
    
    init(icon: String, displayName: String) {
        self.icon = icon
        self.displayName = displayName
    }
    
    enum CodingKeys: String, CodingKey {
        case icon = "icon"
        case displayName = "platform_key"
    }
    
    required init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        self.icon = try values.decode(String.self, forKey: .icon)
        self.displayName = try values.decode(String.self, forKey: .displayName)
    }
}
