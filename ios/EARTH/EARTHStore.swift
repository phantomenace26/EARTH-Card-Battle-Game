import Foundation
import SwiftUI

enum EARTHCardKind: String, Codable, CaseIterable, Identifiable {
    case monster = "Monster"
    case magic = "Magic"

    var id: String { rawValue }
}

struct EARTHCard: Identifiable, Codable {
    var id: UUID = UUID()
    var name: String
    var kind: EARTHCardKind
    var attack: Int = 0
    var defense: Int = 0
    var effect: String = ""
    var artworkFilename: String?
}

struct EARTHDeck: Identifiable, Codable {
    var id: UUID = UUID()
    var name: String
    var cardIDs: [UUID] = []
}

@MainActor
final class EARTHStore: ObservableObject {
    @Published private(set) var cards: [EARTHCard] = []
    @Published private(set) var decks: [EARTHDeck] = []

    private let fileManager = FileManager.default

    private var documentsURL: URL {
        fileManager.urls(for: .documentDirectory, in: .userDomainMask)[0]
    }

    private var dataURL: URL {
        documentsURL.appendingPathComponent("earth-data.json")
    }

    init() {
        load()
        if decks.isEmpty {
            decks = [EARTHDeck(name: "My First Deck")]
            save()
        }
    }

    func addCard(artwork: Data?) {
        var filename: String?

        if let artwork {
            let name = "card-\(UUID().uuidString).jpg"
            let destination = documentsURL.appendingPathComponent(name)
            do {
                try artwork.write(to: destination, options: .atomic)
                filename = name
            } catch {
                print("EARTH artwork save failed: \(error)")
            }
        }

        cards.append(EARTHCard(
            name: "New Card \(cards.count + 1)",
            kind: .monster,
            artworkFilename: filename
        ))
        save()
    }

    func createDeck(named name: String) {
        let cleaned = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleaned.isEmpty else { return }
        decks.append(EARTHDeck(name: cleaned))
        save()
    }

    func add(_ card: EARTHCard, to deck: EARTHDeck) {
        guard let index = decks.firstIndex(where: { $0.id == deck.id }) else { return }
        guard decks[index].cardIDs.count < 40 else { return }
        decks[index].cardIDs.append(card.id)
        save()
    }

    func artworkURL(for card: EARTHCard) -> URL? {
        guard let filename = card.artworkFilename else { return nil }
        return documentsURL.appendingPathComponent(filename)
    }

    private func load() {
        guard let data = try? Data(contentsOf: dataURL),
              let saved = try? JSONDecoder().decode(SavedData.self, from: data) else { return }
        cards = saved.cards
        decks = saved.decks
    }

    private func save() {
        let saved = SavedData(cards: cards, decks: decks)
        guard let data = try? JSONEncoder().encode(saved) else { return }
        try? data.write(to: dataURL, options: .atomic)
    }

    private struct SavedData: Codable {
        var cards: [EARTHCard]
        var decks: [EARTHDeck]
    }
}
