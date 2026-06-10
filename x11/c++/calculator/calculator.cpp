#include "calculator.h"

#include <QApplication>
#include <QPushButton>
#include <QVBoxLayout>
#include <QMenu>
#include <QClipboard>
#include <QGuiApplication>
#include <QFont>
#include <QStack>
#include <QContextMenuEvent>
#include <cmath>

Calculator::Calculator(QWidget *parent)
    : QMainWindow(parent)
{
    setupUI();
}
void Calculator::setupUI()
{
    central = new QWidget(this);
    setCentralWidget(central);

    setFixedSize(420, 620);
    setWindowTitle("Apple Calculator Pro");

    QVBoxLayout *layout = new QVBoxLayout(central);

    // DISPLAY
    display = new QLineEdit();
    display->setReadOnly(true);
    display->setAlignment(Qt::AlignRight);
    display->setFixedHeight(90);
    display->setFont(QFont("Arial", 28));

    display->setStyleSheet(
        "background: rgba(20,20,20,0.95);"
        "color: white;"
        "border-radius: 18px;"
        "padding: 12px;"
    );

    layout->addWidget(display);

    // HISTORY
    history = new QListWidget();
    history->setStyleSheet(
        "background: rgba(255,255,255,0.05);"
        "color: white;"
        "border-radius: 12px;"
    );

    layout->addWidget(history);

    // GRID
    QGridLayout *grid = new QGridLayout();

    QString buttons[4][4] = {
        {"C","⌫","%","/"},
        {"7","8","9","*"},
        {"4","5","6","-"},
        {"1","2","3","+"}
    };

    for(int i=0;i<4;i++){
        for(int j=0;j<4;j++){
            addButton(grid, buttons[i][j], i, j);
        }
    }

    addButton(grid, "0", 4, 0);
    addButton(grid, ".", 4, 1);
    addButton(grid, "=", 4, 2);

    layout->addLayout(grid);

    setStyleSheet(
        "QMainWindow {"
        "background: qlineargradient(x1:0,y1:0,x2:1,y2:1,"
        "stop:0 #0f0f10, stop:1 #2c2c2e);"
        "}"
    );
}

void Calculator::addButton(QGridLayout *grid, QString text, int r, int c)
{
    QPushButton *btn = new QPushButton(text);

    btn->setFixedSize(75,75);

    btn->setStyleSheet(
        "QPushButton {"
        "background: rgba(255,255,255,0.08);"
        "color: white;"
        "border-radius: 18px;"
        "font-size: 20px;"
        "}"
        "QPushButton:hover { background: rgba(255,255,255,0.2); }"
        "QPushButton:pressed { background: rgba(255,255,255,0.35); }"
    );

    grid->addWidget(btn, r, c);

    connect(btn, &QPushButton::clicked,
            this, &Calculator::onButton);
}

void Calculator::onButton()
{
    QPushButton *btn = qobject_cast<QPushButton*>(sender());
    QString val = btn->text();

    if(val == "C"){
        clearAll();
        return;
    }

    if(val == "⌫"){
        backspace();
        return;
    }

    if(val == "="){
        calculate();
        return;
    }

    expression += val;
    display->setText(expression);

    updatePreview();
}

void Calculator::updatePreview()
{
    if(expression.isEmpty()) return;

    double res = evaluate(expression);

    display->setToolTip("= " + QString::number(res));
}

double Calculator::evaluate(QString expr)
{
    QStack<double> values;
    QStack<QChar> ops;

    auto apply = [](double a, double b, QChar op){
        if(op == '+') return a + b;
        if(op == '-') return a - b;
        if(op == '*') return a * b;
        if(op == '/') return b != 0 ? a / b : 0;
        if(op == '%') return fmod(a, b);
        return 0.0;
    };

    QString num;

    for(QChar c : expr)
    {
        if(c.isDigit() || c == '.')
            num += c;
        else
        {
            if(!num.isEmpty())
                values.push(num.toDouble());

            num.clear();

            if(values.size() >= 2 && !ops.isEmpty())
            {
                double b = values.pop();
                double a = values.pop();
                QChar op = ops.pop();
                values.push(apply(a,b,op));
            }

            ops.push(c);
        }
    }

    if(!num.isEmpty())
        values.push(num.toDouble());

    while(values.size() >= 2 && !ops.isEmpty())
    {
        double b = values.pop();
        double a = values.pop();
        QChar op = ops.pop();
        values.push(apply(a,b,op));
    }

    return values.isEmpty() ? 0 : values.top();
}

void Calculator::calculate()
{
    double result = evaluate(expression);

    QString res = QString::number(result);

    addHistory(expression, res);

    expression = res;
    display->setText(expression);
}


void Calculator::addHistory(QString expr, QString result)
{
    history->addItem(expr + " = " + result);
}

void Calculator::clearAll()
{
    expression.clear();
    display->clear();
}

void Calculator::backspace()
{
    expression.chop(1);
    display->setText(expression);
    updatePreview();
}

void Calculator::contextMenuEvent(QContextMenuEvent *event)
{
    QMenu menu(this);

    QAction *copy = menu.addAction("Copy");
    QAction *paste = menu.addAction("Paste");
    menu.addSeparator();
    QAction *clearAct = menu.addAction("Clear");

    QAction *selected = menu.exec(event->globalPos());

    if(selected == copy){
        QGuiApplication::clipboard()->setText(display->text());
    }
    else if(selected == paste){
        expression += QGuiApplication::clipboard()->text();
        display->setText(expression);
    }
    else if(selected == clearAct){
        clearAll();
    }
}


