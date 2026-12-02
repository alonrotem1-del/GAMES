package com.robilomed.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Honour the page's viewport tag, so on tablets the game can lay out at phone width
        // and be scaled up to fill the screen (see fitScreen() in core.js).
        getBridge().getWebView().getSettings().setUseWideViewPort(true);
    }
}
