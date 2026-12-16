// Prototipo indipendente per watchOS 10+. Nessuna credenziale o connessione al gruppo.
import Foundation
import SwiftUI
import WatchKit

@main
struct UndicesimoApp: App {
    var body: some Scene {
        WindowGroup { Segnapunti() }
    }
}

private struct Gara: Codable {
    var nomi = ["Leo", "Max", "Ale", "Sam", "Dani", "Eli", "Gio", "Vale", "Nico", "Tom"]
    var azioni: [Int] = []

    func totale(_ indice: Int, _ azione: Int) -> Int {
        azioni.filter { $0 == indice * 2 + azione }.count
    }

    func gol(_ neri: Bool) -> Int {
        let squadra = neri ? 5..<10 : 0..<5
        return squadra.reduce(0) { $0 + totale($1, 0) }
    }
}

private struct Segnapunti: View {
    @AppStorage("undicesimo.partita.v1") private var archivio = Data()
    @State private var gara = Gara()
    @State private var scelto: Int?
    @State private var modifica = false
    @State private var conferma = false
    @State private var confermaAnnullamento = false
    private let lime = Color(red: 0.75, green: 0.96, blue: 0.32)

    var body: some View {
        ScrollView {
            if let indice = scelto {
                Text(indice < 5 ? "Bianchi" : "Neri").foregroundStyle(lime)
                Text(gara.nomi[indice]).font(.title2.bold())
                HStack {
                    azione("Gol", indice, 0, lime)
                    azione("Assist", indice, 1, .mint)
                }
                Button("Indietro") { scelto = nil }
            } else {
                Text("Bianchi  \(gara.gol(false)) – \(gara.gol(true))  Neri")
                    .font(.headline).foregroundStyle(lime).minimumScaleFactor(0.7)
                ForEach(0..<5, id: \.self) { i in
                    HStack { giocatore(i); giocatore(i + 5) }
                }
                if let ultima = gara.azioni.last {
                    let descrizione = "\(ultima % 2 == 0 ? "Gol" : "Assist") · \(gara.nomi[ultima/2])"
                    Button("Annulla · \(descrizione)") {
                        confermaAnnullamento = true
                    }.font(.caption)
                    .confirmationDialog("Annullare \(descrizione)?", isPresented: $confermaAnnullamento, titleVisibility: .visible) {
                        Button("Sì, annulla", role: .destructive) {
                            _ = gara.azioni.popLast()
                            salva()
                        }
                        Button("Indietro", role: .cancel) {}
                    }
                }
                Text("Riepilogo").font(.headline)
                ForEach(gara.nomi.indices, id: \.self) { i in
                    if i == 0 || i == 5 {
                        Text(i == 0 ? "Bianchi" : "Neri").foregroundStyle(lime)
                    }
                    HStack {
                        Text(gara.nomi[i])
                        Spacer()
                        Text("\(gara.totale(i, 0)) G   \(gara.totale(i, 1)) A")
                    }.font(.caption)
                }
                if gara.azioni.isEmpty {
                    Button("Modifica nomi") { modifica = true }
                } else {
                    Button("Azzera gara", role: .destructive) { conferma = true }
                }
            }
        }
        .onAppear {
            if let copia = try? JSONDecoder().decode(Gara.self, from: archivio), copia.nomi.count == 10 {
                gara = copia
            }
        }
        .sheet(isPresented: $modifica) {
            ScrollView {
                ForEach(gara.nomi.indices, id: \.self) { i in
                    if i == 0 || i == 5 { Text(i == 0 ? "Bianchi" : "Neri") }
                    TextField("Nome", text: $gara.nomi[i])
                }
                Button("Salva") { salva(); modifica = false }
                    .disabled(gara.nomi.contains { $0.trimmingCharacters(in: .whitespaces).isEmpty })
            }.interactiveDismissDisabled()
        }
        .confirmationDialog("Eliminare le azioni?", isPresented: $conferma) {
            Button("Azzera", role: .destructive) { gara.azioni = []; salva() }
        }
    }

    private func giocatore(_ indice: Int) -> some View {
        Button {
            scelto = indice
        } label: {
            Text(gara.nomi[indice]).lineLimit(1).minimumScaleFactor(0.65)
                .frame(maxWidth: .infinity, minHeight: 34)
                .background(indice < 5 ? Color.white : Color(white: 0.16), in: Capsule())
                .foregroundStyle(indice < 5 ? Color.black : Color.white)
        }.buttonStyle(.plain)
    }

    private func azione(_ nome: String, _ indice: Int, _ tipo: Int, _ colore: Color) -> some View {
        Button {
            gara.azioni.append(indice * 2 + tipo)
            salva()
            scelto = nil
            WKInterfaceDevice.current().play(.click)
        } label: {
            VStack {
                Text(nome).font(.headline)
                Text("+1").font(.title2.bold())
            }.foregroundStyle(colore)
        }.tint(colore.opacity(0.25))
    }

    private func salva() {
        if let dati = try? JSONEncoder().encode(gara) { archivio = dati }
    }
}
