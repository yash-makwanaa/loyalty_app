package com.playcent.casho;

import android.content.Intent;
import android.os.Bundle;

import com.playcent.casho.plugins.CashoWebView;
import com.playcent.casho.plugins.Device;
import com.playcent.casho.plugins.LogoutPlugin;
import com.playcent.casho.plugins.OAuthWebViewPlugin;
import com.getcapacitor.BridgeActivity;

import co.boundstate.BranchDeepLinks;
import io.branch.referral.Branch;

public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    registerPlugin(CashoWebView.class);
    registerPlugin(Device.class);
    registerPlugin(OAuthWebViewPlugin.class);
    registerPlugin(LogoutPlugin.class);
    Branch.getInstance();
    registerPlugin(BranchDeepLinks.class);
    super.onCreate(savedInstanceState);
  }

  @Override
  protected void onNewIntent(Intent intent) {
    this.setIntent(intent);
    super.onNewIntent(intent);
  }
}
