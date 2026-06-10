import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    visible: true

    width: 400
    height: 700

    title: "Modern Calculator"

    Rectangle {
        anchors.fill: parent

        gradient: Gradient {
            GradientStop { position: 0.0; color: "#0f2027" }
            GradientStop { position: 0.5; color: "#203a43" }
            GradientStop { position: 1.0; color: "#2c5364" }
        }

        Column {
            anchors.fill: parent
            anchors.margins: 20
            spacing: 20

            Rectangle {
                width: parent.width
                height: 120
                radius: 25

                color: "#20ffffff"

                Text {
                    anchors.right: parent.right
                    anchors.verticalCenter: parent.verticalCenter

                    anchors.rightMargin: 20

                    text: "0"

                    font.pixelSize: 48
                    color: "white"
                }
            }

            GridLayout {
                columns: 4

                rowSpacing: 12
                columnSpacing: 12

                Repeater {

                    model: [
                        "C","⌫","%","÷",
                        "7","8","9","×",
                        "4","5","6","−",
                        "1","2","3","+",
                        "0",".","=",""
                    ]

                    Button {
                        text: modelData

                        Layout.preferredWidth: 80
                        Layout.preferredHeight: 80

                        font.pixelSize: 22
                    }
                }
            }
        }
    }
}
