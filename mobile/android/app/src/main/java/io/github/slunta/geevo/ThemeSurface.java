package io.github.slunta.geevo;

import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ThemeSurface")
public class ThemeSurface extends Plugin {
    private Boolean dark;

    @PluginMethod
    public void setTheme(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            dark = call.getBoolean("dark", false);
            applyTheme();
            call.resolve();
        });
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration configuration) {
        super.handleOnConfigurationChanged(configuration);
        // Capacitor reapplies its system settings first when the device configuration changes.
        getActivity().getWindow().getDecorView().post(this::applyTheme);
    }

    private void applyTheme() {
        if (dark == null) return;

        Window window = getActivity().getWindow();
        int surface = dark ? 0xff182235 : Color.WHITE;
        window.getDecorView().setBackgroundColor(surface);
        getBridge().getWebView().setBackgroundColor(surface);

        // Older Android releases use opaque system bars and cannot all draw dark navigation icons.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
            window.setStatusBarColor(surface);
            boolean needsDarkNavigationBar = Build.VERSION.SDK_INT < Build.VERSION_CODES.O && !dark;
            window.setNavigationBarColor(needsDarkNavigationBar ? 0xff101f38 : surface);
        }
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, window.getDecorView());
        controller.setAppearanceLightStatusBars(!dark);
        controller.setAppearanceLightNavigationBars(!dark);
    }
}
