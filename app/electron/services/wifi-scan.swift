#!/usr/bin/env swift
import Foundation
import CoreWLAN

struct Network: Codable {
    let ssid: String
    let bssid: String
    let channel: Int
    let frequency: Int
    let rssi: Int
    let noise: Int
    let security: String
}

func scanNetworks() -> [Network] {
    guard let interface = CWWiFiClient.shared().interface() else {
        return []
    }
    
    do {
        let networks = try interface.scanForNetworks(withSSID: nil)
        return networks.map { network in
            let channel = network.wlanChannel?.channelNumber ?? 0
            // Approximate frequency from channel
            let frequency: Int
            if channel >= 1 && channel <= 14 {
                frequency = 2407 + (channel * 5)
            } else if channel >= 36 {
                frequency = 5000 + (channel * 5)
            } else {
                frequency = 0
            }
            
            // Get security type
            var securityTypes: [String] = []
            if network.supportsSecurity(.none) { securityTypes.append("Open") }
            if network.supportsSecurity(.WEP) { securityTypes.append("WEP") }
            if network.supportsSecurity(.wpaPersonal) { securityTypes.append("WPA") }
            if network.supportsSecurity(.wpaEnterprise) { securityTypes.append("WPA-E") }
            if network.supportsSecurity(.wpa2Personal) { securityTypes.append("WPA2") }
            if network.supportsSecurity(.wpa2Enterprise) { securityTypes.append("WPA2-E") }
            if network.supportsSecurity(.wpa3Personal) { securityTypes.append("WPA3") }
            if network.supportsSecurity(.wpa3Enterprise) { securityTypes.append("WPA3-E") }
            
            return Network(
                ssid: network.ssid ?? "(Hidden)",
                bssid: network.bssid ?? "",
                channel: channel,
                frequency: frequency,
                rssi: network.rssiValue,
                noise: network.noiseMeasurement,
                security: securityTypes.isEmpty ? "Unknown" : securityTypes.joined(separator: "/")
            )
        }
    } catch {
        return []
    }
}

let networks = scanNetworks()
let encoder = JSONEncoder()
if let jsonData = try? encoder.encode(networks),
   let jsonString = String(data: jsonData, encoding: .utf8) {
    print(jsonString)
}
