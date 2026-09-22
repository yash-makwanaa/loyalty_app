//
//  EventQueue.swift
//  App
//
//  Created by Arjav on 18/10/23.
//

import Foundation

class EventQueue {
    private var eventQueue = Array<Event>()
    private(set) var hasInterceptor = false
    
    static let shared = EventQueue()
    
    //Initializer access level change now
    private init(){}
    
    func peek() -> Event? {
        return self.eventQueue.first
    }
    
    func enqueue(event: Event) {
        if (event.interceptor != nil) {
            hasInterceptor = true;
        }
        self.eventQueue.append(event)
    }
    
    func dequeue() -> Event? {
        if !self.eventQueue.isEmpty {
            return self.eventQueue.removeFirst()
        }
        return nil
    }
}
