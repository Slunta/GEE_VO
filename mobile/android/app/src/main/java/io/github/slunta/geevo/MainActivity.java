package io.github.slunta.geevo;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle state) {
        registerPlugin(ThemeSurface.class);
        super.onCreate(state);
    }
}
