#include "MainWindow.h"

#include "LoginPage.h"
#include "DashboardPage.h"

MainWindow::MainWindow()
{
    resize(1200,700);

    stack =
        new QStackedWidget();

    auto *login =
        new LoginPage();

    auto *dashboard =
        new DashboardPage();

    stack->addWidget(login);
    stack->addWidget(dashboard);

    setCentralWidget(stack);

    connect(
        login,
        SIGNAL(loginSuccess()),
        this,
        SLOT(showDashboard())
    );
}

void MainWindow::showDashboard()
{
    stack->setCurrentIndex(1);
}
