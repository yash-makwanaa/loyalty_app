//
//  MainWebViewController.swift
//  App
//
//  Created by Arjav Dave on 22/07/24.
//

import UIKit
import Capacitor

class MainViewController: CAPBridgeViewController {

    override func viewDidLoad() {
        super.viewDidLoad()

        // Do any additional setup after loading the view.
    }
    
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(CashoDevice())
        bridge?.registerPluginInstance(CashoWebView())
        bridge?.registerPluginInstance(LogoutPlugin())
        bridge?.registerPluginInstance(OAuthWebViewPlugin())
    }
    /*
    // MARK: - Navigation

    // In a storyboard-based application, you will often want to do a little preparation before navigation
    override func prepare(for segue: UIStoryboardSegue, sender: Any?) {
        // Get the new view controller using segue.destination.
        // Pass the selected object to the new view controller.
    }
    */

}
