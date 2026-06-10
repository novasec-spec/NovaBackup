#include <iostream>
#include <fstream>
#include <vector>
#include <string>
using namespace std;

class BankAccount {
private:
    string accountNumber;
    string ownerName;
    double balance;

public:
    BankAccount(string accNum, string owner, double initialBalance) {
        accountNumber = accNum;
        ownerName = owner;
        balance = initialBalance;
    }

    void deposit(double amount) {
        balance += amount;
        cout << "Deposited " << amount << " | New Balance: " << balance << endl;
    }

    void withdraw(double amount) {
        if (amount > balance) {
            cout << "Insufficient funds!" << endl;
        } else {
            balance -= amount;
            cout << "Withdrawn " << amount << " | New Balance: " << balance << endl;
        }
    }

    void display() {
        cout << "Account: " << accountNumber 
             << " | Owner: " << ownerName 
             << " | Balance: " << balance << endl;
    }

    string serialize() {
        return accountNumber + "," + ownerName + "," + to_string(balance);
    }

    static BankAccount deserialize(string line) {
        size_t p1 = line.find(",");
        size_t p2 = line.find(",", p1+1);
        string accNum = line.substr(0, p1);
        string owner = line.substr(p1+1, p2-p1-1);
        double bal = stod(line.substr(p2+1));
        return BankAccount(accNum, owner, bal);
    }
};

vector<BankAccount> accounts;

void saveAccounts() {
    ofstream file("accounts.txt");
    for (auto &acc : accounts) {
        file << acc.serialize() << endl;
    }
    file.close();
}

void loadAccounts() {
    ifstream file("accounts.txt");
    string line;
    while (getline(file, line)) {
        accounts.push_back(BankAccount::deserialize(line));
    }
    file.close();
}

void menu() {
    int choice;
    do {
        cout << "\n--- Bank Menu ---\n";
        cout << "1. Create Account\n";
        cout << "2. Deposit\n";
        cout << "3. Withdraw\n";
        cout << "4. Display Accounts\n";
        cout << "5. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        if (choice == 1) {
            string accNum, owner;
            double bal;
            cout << "Enter Account Number: "; cin >> accNum;
            cout << "Enter Owner Name: "; cin >> owner;
            cout << "Enter Initial Balance: "; cin >> bal;
            accounts.push_back(BankAccount(accNum, owner, bal));
            saveAccounts();
        } else if (choice == 2) {
            string accNum; double amt;
            cout << "Enter Account Number: "; cin >> accNum;
            cout << "Enter Amount: "; cin >> amt;
            for (auto &acc : accounts) {
                acc.deposit(amt);
                saveAccounts();
                break;
            }
        } else if (choice == 3) {
            string accNum; double amt;
            cout << "Enter Account Number: "; cin >> accNum;
            cout << "Enter Amount: "; cin >> amt;
            for (auto &acc : accounts) {
                acc.withdraw(amt);
                saveAccounts();
                break;
            }
        } else if (choice == 4) {
            for (auto &acc : accounts) acc.display();
        }
    } while (choice != 5);
}

int main() {
    loadAccounts();
    menu();
    return 0;
}
