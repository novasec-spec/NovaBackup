import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import QtWebEngine

ApplicationWindow {
    visible: true
    width: 1000
    height: 650
    title: "Mini Browser"

    property string currentUrl: "https://www.google.com"

    ColumnLayout {
        anchors.fill: parent

        // TOP BAR

RowLayout {
    spacing: 10

    Layout.margins: 10
}
            Button {
                text: "←"
                onClicked: webView.goBack()
            }

            Button {
                text: "→"
                onClicked: webView.goForward()
            }

            Button {
                text: "⟳"
                onClicked: webView.reload()
            }

            TextField {
                Layout.fillWidth: true
                text: currentUrl

                onAccepted: {
                    currentUrl = text
                    webView.url = text
                }
            }
        }

        // WEB VIEW
        WebEngineView {
            id: webView
            Layout.fillWidth: true
            Layout.fillHeight: true
            url: currentUrl
        }
    }
}
