import React from "react";
import Dbm from "../../index.js";

export default class GraphApiImageDropdownWithAltText extends Dbm.react.BaseObject {
    _construct() {
        super._construct();

        let valueProperty = this.getDynamicProp("value", null);
        let altText = Dbm.objectPath(this.item.value, "altText");
        this.item.requireProperty("libraryOpen", false);

        this._altTextChangedBound = this._altTextChanged.bind(this);

        Dbm.flow.addUpdateCommand(valueProperty, this._getScopedCallFunctionCommand(this._valueUpdated));
        Dbm.flow.addUpdateCommand(this.item.requireProperty("altText", altText), Dbm.commands.callFunction(this._altTextChangedBound));
    }

    _valueUpdated() {
        console.log("_valueUpdated");

        let imageData = this.getPropValue("value");

        if(imageData && imageData.altText && imageData.altText !== this.item.altText) {
            this.item.altText = imageData.altText;
        }
    }

    _addToLibrary() {
        let imageData = this.getPropValue("value");

        let objectType = "image";

        let parsedUrl = URL.parse(imageData.url);
        
        let fileName = parsedUrl.pathname.substring(parsedUrl.pathname.lastIndexOf("/")+1);

        let changes = [
            {"type": "setIdentifier", "data": {"value": imageData.identifier, "field": "name"}},
            {"type": "setField", "data": {"value": fileName, "field": "name"}},
            {"type": "setField", "data": {"value": fileName, "field": "originalFileName"}},
            {"type": "setField", "data": {"value": parsedUrl.pathname, "field": "path"}},
            {"type": "setField", "data": {"value": imageData.url, "field": "url"}},
            {"type": "setField", "data": {"value": imageData.resizeUrl, "field": "resizeUrl"}},
        ];

        let request = Dbm.getInstance().repository.getItem("graphApi").controller.createItem([objectType], "public", changes);

        Dbm.flow.addUpdateCommand(request.properties.status, Dbm.commands.callFunction(this._libraryImageCreated.bind(this), [request]));
    }

    _libraryImageCreated(aRequest) {
        //console.log("_libraryImageCreated");
        //console.log(aRequest);

        let imageData = {...this.item.value};

        imageData.id = aRequest.item.id;
        this.getDynamicProp("value").getMostUpstreamProperty().value = imageData;
    }

    _generateAltText() {

        let graphApi = Dbm.getInstance().repository.getItem("graphApi").controller;

        let request = graphApi.requestData("admin/altText", {"id": this.getDynamicProp("value").value.id});
        Dbm.flow.addUpdateCommandWhenMatched(request.properties.status, Dbm.loading.LoadingStatus.LOADED, Dbm.commands.callFunction(this._altTextLoaded.bind(this), [request]));

    }

    _altTextLoaded(aRequest) {
        this.item.altText = Dbm.objectPath(aRequest, "data.altText");
    }

    _saveAltTextToLibrary() {
        let changes = [
            {"type": "setField", "data": {"value": this.item.altText, "field": "altText"}},
        ];

        let request = Dbm.getInstance().repository.getItem("graphApi").controller.editItem(this.getPropValue("value").id, changes);
    }

    _updateFromLibrary() {
        console.log("_updateFromLibrary");

        let graphApi = Dbm.getInstance().repository.getItem("graphApi").controller;

        let request = graphApi.requestItem(this.getPropValue("value").id, ["image"]);
        Dbm.flow.addUpdateCommandWhenMatched(request.properties.status, Dbm.loading.LoadingStatus.LOADED, Dbm.commands.callFunction(this._libraryImageLoaded.bind(this), [request]));
        
    }

    _libraryImageLoaded(aRequest) {
        console.log("_libraryImageLoaded");
        console.log(aRequest);

        let item = aRequest.item;

        let imageData = {id: item.id, url: item.url, resizeUrl: item.resizeUrl, identifier: item.identifier, altText: item.altText};
        this.getDynamicProp("value").getMostUpstreamProperty().value = null;

        setTimeout(() => {
            this.getDynamicProp("value").getMostUpstreamProperty().value = imageData;
        }, 100);
        
    }

    _imageSelected(aImage) {
        console.log("_imageSelected");
        console.log(aImage);

        let imageData = {id: aImage.id, url: aImage.url, resizeUrl: aImage.resizeUrl, identifier: aImage.identifier, altText: aImage.altText};
        this.getDynamicProp("value").getMostUpstreamProperty().value = imageData;
    }

    _altTextChanged() {

        let value = this.getPropValue("value");
        if(value && value.altText !== this.item.altText) {
            let newValue = {...value};
            newValue.altText = this.item.altText;
            this.getDynamicProp("value").getMostUpstreamProperty().value = newValue;
        }
    }

    removeImage() {
        console.log("removeImage");
        console.log(this.item.properties, this);

        this.getDynamicProp("value").getMostUpstreamProperty().value = null;

        return this;
    }

    uploadImage(aFile) {
            
        let graphApi = Dbm.getInstance().repository.getItem("graphApi").controller;
    
        let preSign = graphApi.requestData("fileUpload", {"fileName": aFile.name, "mimeType": aFile.type});
        
        Dbm.flow.addDirectUpdateCommand(preSign.getProperty("status"), Dbm.commands.callFunction(this._statusChanged.bind(this), [preSign, aFile])); 
    }
    
        _statusChanged(aPreSign, aFile) {
            console.log("_statusChanged");
            console.log(aPreSign, aFile);
    
            if(aPreSign.status === 1) {
                let url = aPreSign.data.url;
                console.log(url, aPreSign.data);
    
                let headers = {
                    'Content-Type': aFile.type,
                    'Cache-Control': 'no-cache',
                };

                let additionalHeaders = aPreSign.data.additionalHeaders;
                for(let objectName in additionalHeaders) {
                    headers[objectName] = additionalHeaders[objectName];
                }

                fetch(url, {
                    method: 'PUT',
                    headers: new Headers(headers),
                    body: aFile
                 }).then(() => {
                    this.getDynamicProp("value").getMostUpstreamProperty().value = {id: aPreSign.data.id, url: aPreSign.data.publicUrl, resizeUrl: aPreSign.data.publicResizeUrl, identifier: aPreSign.data.identifier};
                    console.log("Uploaded", this.getDynamicProp("value").value);
                    //METODO: send update to editor
                 })
    
            }
        }

    _renderMainElement() {
        let valueProperty = this.getDynamicProp("value", null);

        let closeCommand = Dbm.commands.setProperty(Dbm.react.source.contextVariable("open"), false);

        return this._createMainElement("div", {"className": "skip-editor-drop"},
            Dbm.react.form.FileDropArea.el({"skipClick": true, changeCommands: this._getScopedCallFunctionCommand(this.uploadImage, [Dbm.core.source.event("0")])},
                Dbm.react.form.Dropdown.el({"position": "right"},
                    React.createElement("div", {"data-slot": "button", "className": "admin-image-dropdown admin-image-dropdown-padding"},
                        Dbm.react.area.HasData.el({"check": valueProperty},
                            React.createElement(Dbm.react.image.WidthScaledImage, {"image": valueProperty, targetWidth: 120, className: "full-size background-contain"})
                        ),
                        Dbm.react.area.HasData.el({"check": valueProperty, "checkType": "invert/default"},
                            Dbm.react.div("centered-cell-holder full-size",
                                React.createElement(Dbm.react.image.Image, {"src": "/assets/img/icons/upload-image.svg", "className": "file-drop-area-icon background-contain icon-color:not-set-placeholder"})
                            )
                        ),
                    ),
                    Dbm.react.div("admin-image-dropdown-menu",
                        React.createElement(Dbm.react.interaction.CommandButton, {commands: [Dbm.commands.callScopedFunction(Dbm.react.source.contextVariable("fileSelection"), "selectFiles"), closeCommand]},
                            Dbm.react.div("admin-image-dropdown-menu-row-padding hover-row cursor-pointer", "Upload image")
                        ),
                        React.createElement(Dbm.react.interaction.CommandButton, {commands: [Dbm.commands.setProperty(this.item.properties.libraryOpen, true), closeCommand]}, 
                            Dbm.react.div("admin-image-dropdown-menu-row-padding hover-row cursor-pointer", "Select from library")
                        ),
                        Dbm.react.area.HasData.el({"check": valueProperty},
                            React.createElement(Dbm.react.interaction.CommandButton, {"commands": [this._getScopedCallFunctionCommand(this.removeImage, []), closeCommand]},
                                Dbm.react.div("admin-image-dropdown-menu-row-padding hover-row cursor-pointer", "Remove image")
                            )
                        )
                    )
                )
            ),
            React.createElement(Dbm.react.area.ModalDialog, {"open": this.item.properties.libraryOpen, "className": "image-library-modal-dialog"},
                React.createElement(Dbm.react.interaction.ClickOutsideTrigger, {"commands": Dbm.commands.setProperty(this.item.properties.libraryOpen, false)},
                    React.createElement(Dbm.react.admin.SelectImageFromLibrary, {selectedCommands: [
                        Dbm.commands.callFunction(this._imageSelected.bind(this), [Dbm.core.source.event()]),
                        Dbm.commands.setProperty(this.item.properties.libraryOpen, false)
                    ]})
                )
            )
        );
    }
}