#include "Dashboard.h"

#include <QGridLayout>
#include <QPushButton>
#include <QLabel>

Dashboard::Dashboard()
{
    setStyleSheet(
        "background:#161b22;"
        "color:white;"
    );

    auto *layout =
        new QGridLayout(this);

    QLabel *title =
        new QLabel("NovaSec Dashboard");

    title->setStyleSheet(
        "font-size:28px;"
        "font-weight:bold;"
    );

    QPushButton *notes =
        new QPushButton("Secure Notes");

    QPushButton *vault =
        new QPushButton("Password Vault");

    QPushButton *terminal =
        new QPushButton("Terminal");

    QPushButton *files =
        new QPushButton("Files");

    layout->addWidget(title,0,0,1,2);

    layout->addWidget(notes,1,0);
    layout->addWidget(vault,1,1);

    layout->addWidget(terminal,2,0);
    layout->addWidget(files,2,1);
}
