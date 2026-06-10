#ifndef CALCULATOR_H
#define CALCULATOR_H

#include <QMainWindow>
#include <QLineEdit>
#include <QGridLayout>
#include <QListWidget>

class Calculator : public QMainWindow
{
    Q_OBJECT

public:
    Calculator(QWidget *parent = nullptr);

private:
    QWidget *central;
    QLineEdit *display;
    QListWidget *history;

    QString expression;

    void setupUI();
    void addButton(QGridLayout *grid, QString text, int r, int c);

    double evaluate(QString expr);
    void updatePreview();
    void addHistory(QString expr, QString result);

private slots:
    void onButton();
    void calculate();
    void clearAll();
    void backspace();

protected:
    void contextMenuEvent(QContextMenuEvent *event) override;
};

#endif
