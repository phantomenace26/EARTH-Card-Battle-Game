import PhotosUI
import SwiftUI

struct ContentView: View {
    @EnvironmentObject private var store: EARTHStore
    @State private var selectedPhoto: PhotosPickerItem?
    @State private var showingNewDeck = false
    @State private var deckName = ""

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("EARTH")
                            .font(.system(size: 34, weight: .black, design: .rounded))
                            .tracking(3)
                        Text("CARD BATTLE")
                            .font(.caption.weight(.bold))
                            .tracking(4)
                            .foregroundStyle(.gold)
                        Text("Your cards. Your strategy. Your world.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .padding(.top, 12)

                    HStack {
                        statTile(title: "CARDS", value: "\(store.cards.count)")
                        statTile(title: "DECKS", value: "\(store.decks.count)")
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("CARD FORGE")
                                .font(.headline)
                            Spacer()
                            PhotosPicker(selection: $selectedPhoto, matching: .images) {
                                Label("Import Photo", systemImage: "photo")
                                    .font(.subheadline.weight(.semibold))
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(.orange)
                        }
                        Text("Start building your own Monster and Magic card collection.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("MY DECKS")
                                .font(.headline)
                            Spacer()
                            Button {
                                showingNewDeck = true
                            } label: {
                                Label("New Deck", systemImage: "plus")
                                    .font(.subheadline.weight(.semibold))
                            }
                        }

                        if store.decks.isEmpty {
                            emptyMessage("Your saved decks will appear here.")
                        } else {
                            ForEach(store.decks) { deck in
                                HStack {
                                    Image(systemName: "rectangle.stack.fill")
                                        .foregroundStyle(.orange)
                                    Text(deck.name)
                                        .fontWeight(.semibold)
                                    Spacer()
                                    Text("\(deck.cardIDs.count)/40")
                                        .foregroundStyle(.secondary)
                                        .monospacedDigit()
                                }
                                .padding()
                                .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 12))
                            }
                        }
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        Text("MY COLLECTION")
                            .font(.headline)
                        if store.cards.isEmpty {
                            emptyMessage("Import a photo to create your first custom card.")
                        } else {
                            ForEach(store.cards) { card in
                                HStack(spacing: 12) {
                                    if let url = store.artworkURL(for: card),
                                       let image = UIImage(contentsOfFile: url.path) {
                                        Image(uiImage: image)
                                            .resizable()
                                            .scaledToFill()
                                            .frame(width: 54, height: 68)
                                            .clipShape(RoundedRectangle(cornerRadius: 8))
                                    } else {
                                        RoundedRectangle(cornerRadius: 8)
                                            .fill(.white.opacity(0.08))
                                            .frame(width: 54, height: 68)
                                            .overlay(Image(systemName: "sparkles").foregroundStyle(.orange))
                                    }
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(card.name).fontWeight(.semibold)
                                        Text(card.kind.rawValue.uppercased())
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(.orange)
                                    }
                                    Spacer()
                                }
                                .padding(10)
                                .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 12))
                            }
                        }
                    }
                }
                .padding()
            }
            .background(Color(red: 0.035, green: 0.045, blue: 0.075))
            .navigationBarHidden(true)
            .onChange(of: selectedPhoto) { _, item in
                Task {
                    guard let data = try? await item?.loadTransferable(type: Data.self) else { return }
                    await MainActor.run {
                        store.addCard(artwork: data)
                        selectedPhoto = nil
                    }
                }
            }
            .alert("Create a Deck", isPresented: $showingNewDeck) {
                TextField("Deck name", text: $deckName)
                Button("Cancel", role: .cancel) { deckName = "" }
                Button("Create") {
                    store.createDeck(named: deckName)
                    deckName = ""
                }
            } message: {
                Text("Give your new EARTH deck a name.")
            }
        }
        .tint(.orange)
    }

    private func statTile(title: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(title).font(.caption.weight(.bold)).foregroundStyle(.secondary)
            Text(value).font(.title2.bold()).monospacedDigit()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))
    }

    private func emptyMessage(_ message: String) -> some View {
        Text(message)
            .font(.subheadline)
            .foregroundStyle(.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
            .background(.white.opacity(0.04), in: RoundedRectangle(cornerRadius: 12))
    }
}

private extension ShapeStyle where Self == Color {
    static var gold: Color { Color(red: 0.95, green: 0.68, blue: 0.25) }
}
