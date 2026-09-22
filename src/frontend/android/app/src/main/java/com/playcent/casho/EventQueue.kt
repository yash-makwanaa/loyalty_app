package com.playcent.casho

object EventQueue {
  private var eventQueue = ArrayList<Event>()

  fun peek(): Event? {
    if (this.eventQueue.isEmpty()){
      return null
    }
    return this.eventQueue.first()
  }

  fun enqueue(event: Event) {
    this.eventQueue.add(event)
  }

  fun dequeue(): Event {
    return this.eventQueue.removeAt(0)
  }
}
