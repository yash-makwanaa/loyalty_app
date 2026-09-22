enum CONSTANTS {
  ACTION_JS = `(function() { 
    var nextButton = document.getElementsByClassName('a-last')[0];
    if ( !nextButton || nextButton.classList.contains('a-disabled')) {
      return 'false';
    }
    nextButton.childNodes[0].click()
    return 'true';
  })()`,

  SCRAPE_JS = `(function() {
    var interval = setInterval((_) => {
          const noOrdersText = document.querySelector(\".a-section.a-spacing-top-medium.a-text-center1\")?.innerHTML.trim();
          if (
            noOrdersText?.includes(\"haven't placed an order\") ||
            noOrdersText?.includes(\"have not placed any order\")
          ) {
            clearInterval(interval);
            if (typeof bridge !== \"undefined\") {
              bridge.onElementFoundWithPreviousData(\"\");
            } else if (window.webkit) {
              window.webkit.messageHandlers.onElementFoundWithPreviousData.postMessage(\"\");
            }
          } else if (document.querySelector("#ordersContainer")) {
            clearInterval(interval);
              if(typeof bridge !== 'undefined'){
                  bridge.onStartScraping();
              } else if(window.webkit){
                  window.webkit.messageHandlers.onStartScraping.postMessage("")
              }
              const index = document.querySelector("#ordersContainer").innerText.indexOf("{0}");
              if ({1} && index >= 0) {
                  if(typeof bridge !== 'undefined'){
                  bridge.onElementFoundWithPreviousData(document.querySelector("#ordersContainer").innerHTML)
                  } else if(window.webkit){
                      window.webkit.messageHandlers.onElementFoundWithPreviousData.postMessage(document.querySelector("#ordersContainer").innerHTML)
                  }
              } else {
                  if(typeof bridge !== 'undefined'){
                      bridge.onElementFound(document.querySelector("#ordersContainer").innerHTML)
                  }else if(window.webkit){
                      window.webkit.messageHandlers.onElementFound.postMessage(document.querySelector("#ordersContainer").innerHTML)
                  }
              }
          } else if (document.querySelector(".your-orders-content-container__content")) {
            clearInterval(interval);
              if(typeof bridge !== 'undefined'){
                  bridge.onStartScraping();
              } else if(window.webkit){
                  window.webkit.messageHandlers.onStartScraping.postMessage("")
              }
              const index = document.querySelector(".your-orders-content-container__content").innerText.indexOf("{0}");
              if ({1} && index >= 0) {
                  if(typeof bridge !== 'undefined'){
                  bridge.onElementFoundWithPreviousData(document.querySelector(".your-orders-content-container__content").innerHTML)
                  } else if(window.webkit){
                      window.webkit.messageHandlers.onElementFoundWithPreviousData.postMessage(document.querySelector(".your-orders-content-container__content").innerHTML)
                  }
              } else {
                  if(typeof bridge !== 'undefined'){
                      bridge.onElementFound(document.querySelector(".your-orders-content-container__content").innerHTML)
                  }else if(window.webkit){
                      window.webkit.messageHandlers.onElementFound.postMessage(document.querySelector(".your-orders-content-container__content").innerHTML)
                  }
              }
          }
        }, 1000);
          return 'await'
  })()`,

  SCRAPE_JS_FOR_IDENTITY = `(function() {
    var interval = setInterval((_) => {
      if (document.querySelector(".a-box-inner.a-padding-none>.a-unordered-list.a-nostyle.a-box-list")) {
          clearInterval(interval);
          if(typeof bridge !== 'undefined'){
              bridge.onStartScraping();
              bridge.onElementFound(document.querySelector(".a-box-inner.a-padding-none>.a-unordered-list.a-nostyle.a-box-list").innerHTML)
          }else if(window.webkit){
              window.webkit.messageHandlers.onStartScraping.postMessage("")
              window.webkit.messageHandlers.onElementFound.postMessage(document.querySelector(".a-box-inner.a-padding-none>.a-unordered-list.a-nostyle.a-box-list").innerHTML)
          }
      }
    }, 1000);
    return "await";
})()`,
  MAX_ACTION_COUNT = 10,
  USERAGENT = `Mozilla/5.0 (X11; U; Linux i686; en-US; rv:1.9.0.4) Gecko/20100101 Firefox/4.0`,
  NEXT_SYNC_IN_DAYS = 30,
  IDENTITY_PATH = '/ax/account/manage',
  ORDER_RES_END_POINT = 'amazon/document/order/',
  IDENTITY_RES_END_POINT = 'amazon/document/identity/',
  ORDERS_PAGE_PATH = '/gp/your-account/order-history',
  PLATFORM_NAME = 'amazon',
}

export default CONSTANTS;
