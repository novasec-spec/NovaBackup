#include "DashboardPage.h"

#include <QHBoxLayout>
#include <QVBoxLayout>
#include <QPushButton>
#include <QLabel>
#include <QLineEdit>

DashboardPage::DashboardPage()
{
    auto *root =
        new QHBoxLayout(this);

    QWidget *sidebar =
        new QWidget();

    sidebar->setFixedWidth(220);

    sidebar->setStyleSheet(
        "background:#2d3748;"
        "color:white;"
    );

    auto *sideLayout =
        new QVBoxLayout(sidebar);

    QLabel *logo =
        new QLabel("Nova");

    logo->setStyleSheet(
        "font-size:26px;"
        "font-weight:bold;"
        "padding:15px;"
    );

    QPushButton *dashboard =
        new QPushButton("Dashboard");

    QPushButton *notes =
        new QPushButton("Notes");

    QPushButton *vault =
        new QPushButton("Vault");

    QPushButton *settings =
        new QPushButton("Settings");

    sideLayout->addWidget(logo);
    sideLayout->addWidget(dashboard);
    sideLayout->addWidget(notes);
    sideLayout->addWidget(vault);
    sideLayout->addWidget(settings);
    sideLayout->addStretch();

    QWidget *content =
        new QWidget();

    auto *contentLayout =
        new QVBoxLayout(content);

    QLineEdit *search =
        new QLineEdit();

    search->setPlaceholderText(
        "Search..."
    );

    QLabel *welcome =
        new QLabel(
            "Welcome to Nova Workspace"
        );

    welcome->setStyleSheet(
        "font-size:28px;"
        "font-weight:bold;"
    );

    QLabel *profile =
        new QLabel(
            "User: Admin"
        );

    contentLayout->addWidget(search);
    contentLayout->addWidget(welcome);
    contentLayout->addWidget(profile);
    contentLayout->addStretch();

    root->addWidget(sidebar);
    root->addWidget(content);
}
