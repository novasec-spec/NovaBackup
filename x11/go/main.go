package main

import (
	"strconv"

	"fyne.io/fyne/v2"
	"fyne.io/fyne/v2/app"
	"fyne.io/fyne/v2/container"
	"fyne.io/fyne/v2/widget"
)

func main() {

	a := app.New()

	w := a.NewWindow("Modern Calculator")

	w.Resize(fyne.NewSize(400, 650))

	display := widget.NewLabel("0")

	current := ""

	appendDigit := func(d string) {
		current += d
		display.SetText(current)
	}

	buttons := container.NewGridWithColumns(4,

		widget.NewButton("7", func() {
			appendDigit("7")
		}),

		widget.NewButton("8", func() {
			appendDigit("8")
		}),

		widget.NewButton("9", func() {
			appendDigit("9")
		}),

		widget.NewButton("+", func() {
			appendDigit("+")
		}),

		widget.NewButton("4", func() {
			appendDigit("4")
		}),

		widget.NewButton("5", func() {
			appendDigit("5")
		}),

		widget.NewButton("6", func() {
			appendDigit("6")
		}),

		widget.NewButton("-", func() {
			appendDigit("-")
		}),

		widget.NewButton("1", func() {
			appendDigit("1")
		}),

		widget.NewButton("2", func() {
			appendDigit("2")
		}),

		widget.NewButton("3", func() {
			appendDigit("3")
		}),

		widget.NewButton("*", func() {
			appendDigit("*")
		}),

		widget.NewButton("C", func() {
			current = ""
			display.SetText("0")
		}),

		widget.NewButton("0", func() {
			appendDigit("0")
		}),

		widget.NewButton("=", func() {

			result := evaluate(current)

			display.SetText(result)

			current = result
		}),

		widget.NewButton("/", func() {
			appendDigit("/")
		}),
	)

	content := container.NewBorder(
		display,
		nil,
		nil,
		nil,
		buttons,
	)

	w.SetContent(content)

	w.ShowAndRun()
}

func evaluate(expr string) string {

	if expr == "" {
		return "0"
	}

	return strconv.Itoa(0)
}
