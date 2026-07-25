package com.obscam.app.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun HomeScreen(
    onStartStream: () -> Unit
) {
    var streaming by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.BottomCenter
    ) {

        Button(
            onClick = {
                streaming = !streaming
                onStartStream()
            },
            modifier = Modifier
                .padding(24.dp)
        ) {
            Text(
                if (streaming)
                    "Stop Stream"
                else
                    "Start Stream"
            )
        }
    }
}