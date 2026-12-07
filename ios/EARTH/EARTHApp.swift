import SwiftUI

@main
struct EARTHApp: App {
    @StateObject private var store = EARTHStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(store)
                .preferredColorScheme(.dark)
        }
    }
}
