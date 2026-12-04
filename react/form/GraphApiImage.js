import React from "react";
import Dbm from "../../index.js";

export default class GraphApiImage extends Dbm.react.BaseObject {
    _construct() {
        super._construct();

        this.item.requireProperty("selectMode", "overview");
        this.item.requireProperty("libraryOpen", false);
        let value = this.getDynamicProp("value", null);

        let imageElement = Dbm.react.div("file-drop-area file-drop-area-padding",
            Dbm.react.div("flex-row small-item-spacing",
                Dbm.react.div("flex-resize",
                    Dbm.react.admin.SelectedImage.el({id: value})
                ),
                Dbm.react.div("flex-no-resize",
                    React.createElement(Dbm.react.interaction.ConfirmButton, {"command": this._getScopedCallFunctionCommand(this.removeImage, [])},
                        React.createElement(Dbm.react.image.Image, {"src": "/assets/img/icons/remove-image.svg", "className": "background-contain text-row-icon icon-color:action cursor-pointer"}),
                        React.createElement("div", {"data-slot": "confirm", className: "absolute-container cursor-pointer", title: "Click to remove"},
                            React.createElement(Dbm.react.image.Image, {"src": "/assets/img/icons/remove-image.svg", "className": "background-contain text-row-icon hover-icon icon-color:remove-action cursor-pointer"}),
                            React.createElement("div", {className:"centered-tip-text no-pointer-events"},
                                "Remove image?"
                            )
                        )
                    )
                )
            )
        );

        let uploadElement = React.createElement(Dbm.react.form.FileDropArea, {"skipClick": true, changeCommands: this._getScopedCallFunctionCommand(this.uploadImage, [Dbm.core.source.event("0")])},
            React.createElement("div", {className: "flex-row"},
                React.createElement("div", {className: "flex-resize half"},
                    React.createElement(Dbm.react.interaction.CommandButton, {command: Dbm.commands.callScopedFunction(Dbm.react.source.contextVariable("fileSelection").addLogs(), "selectFiles")}, 
                        React.createElement("div", {className: "file-drop-area-padding"},
                            React.createElement(Dbm.react.image.Image, {"src": "/assets/img/icons/upload.svg", "className": "file-drop-area-icon background-contain"}),
                            Dbm.react.spacing("micro"),
                            React.createElement("div", {className: "text-align-center"}, "Upload image")
                        )
                    )
                ),
                React.createElement("div", {className: "flex-no-resize flex-column"},
                    React.createElement("div", {className: "flex-resize"}),
                    React.createElement("div", {className: "flex-no-resize"}, "or"),
                    React.createElement("div", {className: "flex-resize"}),
                ),
                React.createElement("div", {className: "flex-resize half"},
                    React.createElement(Dbm.react.interaction.CommandButton, {command: Dbm.commands.setProperty(this.item.properties.libraryOpen, true)}, 
                        React.createElement("div", {className: "file-drop-area-padding"}, 
                            React.createElement(Dbm.react.image.Image, {"src": "/assets/img/icons/image-library.svg", "className": "file-drop-area-icon background-contain"}),
                            Dbm.react.spacing("micro"),
                            React.createElement("div", {className: "text-align-center"}, "Select from library")
                        )
                    )
                ),
            )
        );

        let elementSwitch = Dbm.flow.updatefunctions.logic.switchValue(value).setDefaultValue(imageElement).addCase(null, uploadElement).addCase(undefined, uploadElement);

        this.item.requireProperty("element", null).connectInput(elementSwitch.output.properties.value);
    }

    _imageUploaded(aUploader) {
        console.log("_imageUploaded");
        console.log(aUploader);

        this.getDynamicProp("value").getMostUpstreamProperty().value = aUploader.item.item.id;
    }

    _imageSelected(aEvent) {
        console.log("_imageSelected");
        console.log(aEvent);

        this.getDynamicProp("value").getMostUpstreamProperty().value = aEvent.id;
    }

    removeImage() {
        this.getDynamicProp("value").getMostUpstreamProperty().value = null;
    }

    uploadImage(aFile) {
        let fileUploader = new Dbm.graphapi.webclient.admin.ImageUploader();
        fileUploader.setFile(aFile);
        Dbm.flow.addUpdateCommandWhenMatched(fileUploader.item.properties.status, Dbm.loading.LoadingStatus.LOADED, this._getScopedCallFunctionCommand(this._imageUploaded, [fileUploader]));
        fileUploader.uploadImage();
    }

    _renderMainElement() {

        let value = this.getDynamicProp("value");

        return this._createMainElement("div", {"className": "skip-editor-drop"},
            React.createElement(Dbm.react.area.InsertElement, {element: this.item.properties.element}),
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

