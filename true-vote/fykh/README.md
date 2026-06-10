const puppeteer = require('puppeteer'); // v23.0.0 or later

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    const timeout = 5000;
    page.setDefaultTimeout(timeout);

    {
        const targetPage = page;
        await targetPage.setViewport({
            width: 135,
            height: 922
        })
    }
    {
        const targetPage = page;
        await targetPage.goto('http://localhost:5174/home');
    }

    await browser.close();

})().catch(err => {
    console.error(err);
    process.exit(1);
});
