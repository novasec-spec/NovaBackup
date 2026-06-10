#include "LoginPage.h"

#include <QVBoxLayout>
#include <QLineEdit>
#include <QPushButton>
#include <QLabel>
#include <QFrame>

LoginPage::LoginPage()
{
    setStyleSheet(R"(

    QWidget{
        background:qlineargradient(
            x1:0,y1:0,
            x2:1,y2:1,
            stop:0 #667eea,
            stop:1 #764ba2
        );
    }

    QLineEdit{
        padding:12px;
        border-radius:10px;
        background:white;
    }

    QPushButton{
        background:white;
        padding:12px;
        border-radius:10px;
        font-weight:bold;
    }

    )");

    auto *layout = new QVBoxLayout(this);

    auto *card = new QFrame();
    card->setStyleSheet(
        "background:rgba(255,255,255,0.95);"
        "border-radius:20px;"
    );

    auto *cardLayout = new QVBoxLayout(card);

    QLabel *title =
        new QLabel("Nova Workspace");

    title->setStyleSheet(
        "font-size:30px;"
        "font-weight:bold;"
        "color:#333;"
    );

    QLineEdit *user =
        new QLineEdit();

    user->setPlaceholderText("Username");

    QLineEdit *pass =
        new QLineEdit();

    pass->setPlaceholderText("Password");
    pass->setEchoMode(QLineEdit::Password);

    QPushButton *login =
        new QPushButton("Login");

    cardLayout->addWidget(title);
    cardLayout->addWidget(user);
    cardLayout->addWidget(pass);
    cardLayout->addWidget(login);

    layout->addStretch();
    layout->addWidget(card);
    layout->addStretch();

    connect(login,&QPushButton::clicked,[=]()
    {
        if(
            user->text()=="admin" &&
            pass->text()=="1234"
        )
        {
            emit loginSuccess();
        }
    });
}

