#include <QApplication>
#include <QPushButton>
#include <QVBoxLayout>
#include <QWidget>
#include <QMessageBox>

class BankUI : public QWidget {
public:
    BankUI() {
        QVBoxLayout *layout = new QVBoxLayout(this);

        QPushButton *depositBtn = new QPushButton("Deposit");
        QPushButton *withdrawBtn = new QPushButton("Withdraw");
        QPushButton *displayBtn = new QPushButton("Display Balance");

        layout->addWidget(depositBtn);
        layout->addWidget(withdrawBtn);
        layout->addWidget(displayBtn);

        connect(depositBtn, &QPushButton::clicked, this, [](){
            QMessageBox::information(nullptr, "Deposit", "Deposit clicked!");
        });
        connect(withdrawBtn, &QPushButton::clicked, this, [](){
            QMessageBox::information(nullptr, "Withdraw", "Withdraw clicked!");
        });
        connect(displayBtn, &QPushButton::clicked, this, [](){
            QMessageBox::information(nullptr, "Balance", "Balance displayed!");
        });
    }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    BankUI window;
    window.show();
    return app.exec();
}
