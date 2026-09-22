var open = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function() {
    this.addEventListener("load", async () => {
        if (this.status >=200 && this.status<300) {
            try {
                var response = this.response
                if(this.response instanceof Blob) {
                    response = await this.response.text()
                } else if (this.response instanceof Object){
                    response = JSON.stringify(response)
                }
                var message = JSON.stringify({"code" : this.status, "url" : this.responseURL, response})
                webkit.messageHandlers.onRequestIntercepted.postMessage(message);
            } catch (err) { }
        }
    });
    open.apply(this, arguments);
};
