package com.obscam.app.camera

import androidx.camera.view.PreviewView
import androidx.compose.runtime.Composable
import androidx.compose.ui.viewinterop.AndroidView
import android.content.Context

@Composable
fun CameraPreview(
    context: Context,
    onPreviewReady: (PreviewView) -> Unit
) {
    AndroidView(
        factory = {
            PreviewView(context).apply {
                onPreviewReady(this)
            }
        }
    )
}