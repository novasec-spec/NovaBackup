#include "NotesView.h"

#include <QVBoxLayout>
#include <QTextEdit>
#include <QLabel>

NotesView::NotesView()
{
    auto *layout =
        new QVBoxLayout(this);

    QLabel *title =
        new QLabel("Notes");

    title->setStyleSheet(
        "font-size:24px;"
        "font-weight:bold;"
    );

    QTextEdit *editor =
        new QTextEdit();

    editor->setPlaceholderText(
        "Write notes here..."
    );

    layout->addWidget(title);
    layout->addWidget(editor);
}
setContextMenuPolicy(
    Qt::CustomContextMenu
);

connect(
    this,
    &QWidget::customContextMenuRequested,
    [=](const QPoint &pos)
{
    QMenu menu;

    menu.addAction("New Note");
    menu.addAction("Save");
    menu.addAction("Delete");

    menu.exec(
        mapToGlobal(pos)
    );
});
