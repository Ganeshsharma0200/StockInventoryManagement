package com.obscam.app.streaming

object StreamManager {

    private var streaming = false

    fun startStream() {
        streaming = true
        println("Streaming Started")
    }

    fun stopStream() {
        streaming = false
        println("Streaming Stopped")
    }

    fun isStreaming(): Boolean {
        return streaming
    }
}