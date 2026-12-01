import React from "react";
import Dbm from "../../index.js";
import {createElement} from "react";

export {default as BaseObject} from "./BaseObject.js";

export * as gallery from "./gallery/index.js";
export * as content from "./content/index.js";
export * as admin from "./admin/index.js";
export * as faq from "./faq/index.js";
export * as redirect from "./redirect/index.js";
export * as signin from "./signin/index.js";
export * as section from "./section/index.js";

export {default as Image} from "./Image.js";

export let createToolConfiguration = function(aId, aName, aInitialData = {}, aSanitizeSettings = {}, aIcon = null) {

    class DynamicEditorBlock extends Dbm.react.admin.editor.EditorBlock {

        _construct() {
            super._construct();
        }

        static get toolbox() {

            return {
                title: aName,
                icon: aIcon
            };
        }

        static get sanitize() {
            return aSanitizeSettings;
        }
    }

    let returnObject = {
        "class": DynamicEditorBlock,
        "config": {
            "module": aId,
            "name": aName,
        },
        "data": aInitialData,
        "inlineToolbar": true,
        "toolbox": {
            title: aName,
            icon: aIcon
        }
    }

    return returnObject;
}

export const registerEditorModule = function(aModuleName, aName, aEditorModule = null, aInitialData = {}, aSanitizeSettings = {}) {

    if(!aEditorModule) {
        aEditorModule = getDefaultEditorModule();
    }

    let editorConfigItem = Dbm.getInstance().repository.getItem("editorjs");
    let tools = editorConfigItem.tools ? {...editorConfigItem.tools} : {};

    let editorItem = new Dbm.repository.Item();
    editorItem.setValue("controller", aEditorModule);
    editorItem.register("moduleCreators/blocks/editor/" + aModuleName);

    tools[aModuleName] = createToolConfiguration(aModuleName, aName, aInitialData, aSanitizeSettings);

    editorConfigItem.setValue("tools", tools);

    return editorItem;
}

export const registerBlockEditor = function(aModuleName, aName, aEditorElement = null, aInitialData = {}, aSanitizeSettings = {}) {
    let editorModule;
    if(!aEditorElement) {
        editorModule = getDefaultEditorModule();
    }
    else {
        editorModule = new Dbm.react.modules.ModuleCreator();
        editorModule.setMainElement(aEditorElement);
    }

    let editorBlock = registerEditorModule(aModuleName, aName, editorModule, aInitialData, aSanitizeSettings);

    return editorBlock;
}

export const registerFrontBlock = function(aModuleName, aElement) {
    
    let elementItem = new Dbm.repository.Item();
    elementItem.setValue("element", aElement);
    elementItem.register("blocks/" + aModuleName);

    return elementItem;
}

export const registerBlock = function(aModuleName, aName, aElement, aEditorElement = null, aInitialData = {}, aSanitizeSettings = {}) {

    let editorBlock = registerBlockEditor(aModuleName, aName, aEditorElement, aInitialData, aSanitizeSettings);
    let displayBlock = registerFrontBlock(aModuleName, aElement);

    return {"editorBlock": editorBlock, "displayBlock": displayBlock};
} 

export const getDefaultEditorModule = function() {
    let moduleItem = Dbm.getInstance().repository.getItem("editorjs");

    let displayNameModule = moduleItem.defaultEditor;
    if(!displayNameModule) {
        displayNameModule = new Dbm.react.modules.ModuleCreator();

        let displayNameEditor = Dbm.react.admin.editor.EditorBlockName.el();
        displayNameModule.setMainElement(displayNameEditor);

        moduleItem.setValue("defaultEditor", displayNameModule);
    }

    return displayNameModule;
}

export const registerRichText = function(aType, aName, aClassName = null) {

    if(!aClassName) {
        aClassName = aType;
    }
    
    let editor = Dbm.react.div(aClassName + "-text-field",
        Dbm.react.admin.editor.fields.RichTextField.el({"name": "text"})
    );
    let block = registerBlock("text/" + aType, aName, createElement("p", {"className": aClassName}, Dbm.react.text.htmlText(Dbm.react.source.blockData("text"))), editor, {}, {"text": false});
    block.displayBlock.setValue("isText", true);
    
}

export const registerAllBlocks = function() {
    registerBlock("cookie/settings", "Cookie settings", createElement(Dbm.react.cookies.CookieSettings));
    registerBlock("login/loginForm", "Login form", createElement(Dbm.react.login.LoginForm));
    registerBlock("admin/pageList", "Admin / Page list", createElement(Dbm.react.admin.pages.PageList), createElement(Dbm.react.admin.pages.PageList));
    registerBlock("admin/website", "Admin / Edit website", createElement(Dbm.react.admin.website.EditWebsite));

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Object type"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "objectType"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Additional types (optional)"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "additionalTypes"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Encodings"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "encodings"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Name field"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "nameField"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Visibility"},
                createElement(Dbm.react.admin.editor.fields.SelectionField, {name: "visibility"},
                    createElement("option", {value: null}, "Default"),
                    createElement("option", {value: "draft"}, "Draft"),
                    createElement("option", {value: "public"}, "Public"),
                    createElement("option", {value: "private"}, "Private"),
                )
            ),
        );

        registerBlock("admin/objects/list", "Admin / Object list", createElement(Dbm.react.blocks.admin.objects.List), editor);
        
    }
    
    registerBlock("admin/objects/edit", "Admin / Edit object", createElement(Dbm.react.blocks.admin.objects.Edit));
    registerBlock("admin/objects/explore", "Admin / Explore object", createElement(Dbm.react.blocks.admin.objects.Explore));
    registerBlock("admin/objects/apiCommands", "Admin / Object API commands", createElement(Dbm.react.blocks.admin.objects.RunObjectCommands));
    registerBlock("admin/users", "Admin / Users", createElement(Dbm.react.blocks.admin.objects.Users));
    registerBlock("admin/users/user", "Admin / User", createElement(Dbm.react.blocks.admin.objects.User));

    registerBlock("admin/actions", "Admin / Actions", createElement(Dbm.react.blocks.admin.actions.Actions));
    registerBlock("admin/actions/performAction", "Admin / Perform action", createElement(Dbm.react.blocks.admin.actions.PerformAction));

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Image 1"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image1"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Image 2"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image2"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Image 3"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image3"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Image 4"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image4"})
            ),
            createElement("div", {className: "spacing medium"})
        );
        registerBlock("gallery/imageGallery", "Image gallery", createElement(Dbm.react.blocks.gallery.ImageGallery, {}), editor);
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Image 1"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image1"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Image 2"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image2"})
            )
        );
        registerBlock("gallery/doubleImage", "Double image", createElement(Dbm.react.blocks.gallery.DoubleImage, {}), editor);
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Image"},
                createElement(Dbm.react.admin.editor.fields.ImageField, {name: "image"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Title"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "title"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Content"},
                createElement(Dbm.react.admin.editor.fields.RichTextField, {name: "text"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Url"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "url"})
            ),
            createElement("div", {className: "spacing medium"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Button"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "buttonText"})
            )
        );
        registerBlock("content/card", "Card", createElement(Dbm.react.blocks.content.Card, {}), editor, {}, {"title": true, "text": true, "button": true});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Content block"},
                createElement(Dbm.react.admin.editor.fields.SelectObjectField, {name: "contentBlock", "objectType": "contentBlock"})
            )
        );
        registerBlock("content/contentBlock", "Content block", createElement(Dbm.react.blocks.content.ContentBlock, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Link list"},
                createElement(Dbm.react.admin.editor.fields.SelectObjectField, {name: "list", "objectType": "linkList"})
            )
        );
        registerBlock("content/linkList", "Link list", createElement(Dbm.react.blocks.content.LinkList, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Sections"},
                createElement(Dbm.react.admin.editor.fields.ArrayField, {name: "sections"},
                    createElement("div", {},
                        createElement(Dbm.react.form.EditObjectProperty, {"value": Dbm.react.source.item("properties.value"), "path": "image"},
                            createElement(Dbm.react.form.GraphApiImageWithAltText, {"value": Dbm.react.source.contextVariable("value"), "className": "standard-field standard-field-padding full-width"})
                        ),
                        createElement(Dbm.react.form.EditObjectProperty, {"value": Dbm.react.source.item("properties.value"), "path": "title"},
                            createElement(Dbm.react.form.FormField, {"value": Dbm.react.source.contextVariable("value"), "className": "standard-field standard-field-padding full-width"})
                        ),
                        createElement(Dbm.react.form.EditObjectProperty, {"value": Dbm.react.source.item("properties.value"), "path": "link", initialValue: {}},
                            createElement("div", {"className": "standard-field"}, 
                                createElement(Dbm.react.form.Link, {"value": Dbm.react.source.contextVariable("value")})
                            )
                        ),
                        createElement(Dbm.react.form.EditObjectProperty, {"value": Dbm.react.source.item("properties.value"), "path": "content"},
                            createElement(Dbm.react.form.EditableContent, {"value": Dbm.react.source.contextVariable("value"), "className": "standard-field standard-field-padding full-width"})
                        )
                    )
                )
            )
        );
        registerBlock("content/sectionsGrid", "Sections grid", createElement(Dbm.react.blocks.content.SectionsGrid, {}), editor, {}, {"sections": true, "content": true});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Link name"},
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "linkName"})
            )
        );
        registerBlock("content/anchorPosition", "Anchor position", createElement(Dbm.react.blocks.content.AnchorPosition, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Redirect when signed in (optional)"}),
            createElement(Dbm.react.admin.editor.fields.TextField, {name: "signedInUrl"}),
            createElement(Dbm.react.form.LabelledArea, {label: "Redirect when signed out (optional)"}),
            createElement(Dbm.react.admin.editor.fields.TextField, {name: "signedOutUrl"})
        );
        registerBlock("redirect/signedInRedirect", "Redirect / Signed in?", createElement(Dbm.react.blocks.redirect.SignedInRedirect, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            
        );
        registerBlock("signIn/signIn", "Sign in / Sign in form", createElement(Dbm.react.blocks.signin.SignIn, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Initial sections"}, 
                createElement(Dbm.react.admin.editor.fields.SelectObjectsField, {objectType: "helpSection", name:"initialSections", "encoding": "title", "nameField": "title"})
            ),
            createElement(Dbm.react.form.LabelledArea, {label: "Hide ask a question"}, 
                createElement(Dbm.react.admin.editor.fields.CheckboxField, {"name": "skipSearch"}),
                "Hide"
            ),
        );
        registerBlock("faq/askAQuestion", "FAQ / Ask a question", createElement(Dbm.react.blocks.faq.AskAQuestion, {}), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Color"}, 
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "color"})
            ),
            createElement(Dbm.react.form.LabelledArea, {label: "Vertical spacing"}, 
                createElement(Dbm.react.admin.editor.fields.CheckboxField, {"name": "skipSpacing"}),
                "Skip"
            ),
        );
        let block = registerBlock("section/coloredBackgroundSection", "(legacy) Section / Colored background", createElement(Dbm.react.blocks.section.ColoredBackgroundSectionLegacy, {}), editor, {}, {});
        block.displayBlock.setValue("isSection", true);
    }

    {
        Dbm.react.blocks.section.ColoredBackgroundSection.registerBlock();

        let editor = Dbm.react.admin.editor.EditorBlockName.el({},
            Dbm.react.form.LabelledArea.el({label: "Color"}),
            Dbm.react.admin.editor.fields.TextField.el({name: "color"}),
            Dbm.react.form.LabelledArea.el({label: "Vertical spacing"}, 
                Dbm.react.admin.editor.fields.CheckboxField.el({"name": "skipSpacing"}),
                "Skip"
            ),
            Dbm.react.form.LabelledArea.el({label: "Content"}), 
            Dbm.react.admin.editor.fields.EditorBlocks.el({"name": "content"}),
        );

        registerBlockEditor(Dbm.react.blocks.section.ColoredBackgroundSection.BLOCK_IDENTIFIER, "Section / Colored background", editor, {}, {"content": true});
    }

    {
        Dbm.react.blocks.section.ImageAndContent.registerBlock();

        let editor = Dbm.react.admin.editor.EditorBlockName.el({},
            Dbm.react.form.LabelledArea.el({label: "Image"}),
            Dbm.react.admin.editor.fields.ImageField.el({name: "image"}),
            Dbm.react.form.LabelledArea.el({label: "Content"}), 
            Dbm.react.admin.editor.fields.EditorBlocks.el({"name": "content"}),
        );

        registerBlockEditor(Dbm.react.blocks.section.ImageAndContent.BLOCK_IDENTIFIER, "Section / Image and content", editor, {}, {"content": true});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Color"}, 
                createElement(Dbm.react.admin.editor.fields.TextField, {name: "color"})
            ),
            createElement(Dbm.react.form.LabelledArea, {label: "Dark background"}, 
                createElement(Dbm.react.admin.editor.fields.CheckboxField, {"name": "invertText"}),
                "Invert text"
            ),
        );
        let block = registerBlock("section/coloredBoxSection", "(legacy) Section / Colored box", createElement(Dbm.react.blocks.section.ColoredBoxSection, {}), editor, {}, {});
        block.displayBlock.setValue("isSection", true);
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            
        );
        let block = registerBlock("section/endSection", "(legacy) Section / End", createElement("div", {"data-section-end": "1"}), editor, {}, {});
        block.displayBlock.setValue("isSection", true);
        block.displayBlock.setValue("endSection", true);
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            
        );
        let block = registerBlock("content/spacing", "Spacing", createElement(Dbm.react.blocks.content.Spacing), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            
        );
        let block = registerBlock("content/spacingLine", "Spacing line", createElement(Dbm.react.blocks.content.SpacingLine), editor, {}, {});
    }

    {
        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            
        );
        let block = registerBlock("content/skipSpacing", "Skip spacing", createElement("div", {"data-skip-spacing": "1"}), editor, {}, {});
    }

    {
        let buttonTypes = [];
        {
            let button = new Dbm.repository.Item();
            button.setId("primary");
            button.setValue("type", "primary");
            button.setValue("name", "Primary");
            buttonTypes.push(button);
        }
        {
            let button = new Dbm.repository.Item();
            button.setId("secondary");
            button.setValue("type", "secondary");
            button.setValue("name", "Secondary");
            buttonTypes.push(button);
        }

        let editor = createElement(Dbm.react.admin.editor.EditorBlockName, {},
            createElement(Dbm.react.form.LabelledArea, {label: "Buttons"}, 
                createElement(Dbm.react.admin.editor.fields.ArrayField, {name: "buttons"},
                    createElement("div", {"className": "standard-field flex-row vertically-center-items"},
                        createElement("div", {"className": "flex-row-item flex-no-resize"},
                            createElement(Dbm.react.form.EditObjectProperty, {"value": Dbm.react.source.item("properties.value"), "path": "type"},
                                createElement(Dbm.react.form.CustomSelection, {"value": Dbm.react.source.contextVariable("value"), "items": buttonTypes, "path": "type", "position": "right"},
                                    createElement("div", {"data-slot": "button", "className": "standard-field-padding"},
                                        Dbm.react.area.HasData.el({check: Dbm.react.source.contextVariable("value")},
                                            Dbm.react.context.AddItemToContext.el({item: Dbm.react.source.contextVariable("selectedItem")}, 
                                                Dbm.react.div("", Dbm.react.text.text(Dbm.react.source.item("name")))
                                            )
                                        ),
                                        Dbm.react.area.HasData.el({check: Dbm.react.source.contextVariable("value"), checkType: "invert/default"},
                                            Dbm.react.div("", Dbm.react.text.translatedText("Select type"))
                                        ),
                                    ),
                                    createElement("div", {},
                                        createElement(Dbm.react.area.List, {items: Dbm.react.source.contextVariable("rows"), as: "row"},
                                            createElement(Dbm.react.context.AddItemToContext, {
                                            item: Dbm.react.source.contextVariable("row.forItem"),
                                            children: createElement(Dbm.react.interaction.CommandButton, {
                                                commands: [Dbm.commands.setProperty(Dbm.react.source.contextVariable("row.properties.selected"), true), Dbm.react.source.contextVariable("closeCommand")],
                                                children: createElement("div", {
                                                children: Dbm.react.text.text(Dbm.react.source.item("name"))
                                                })
                                            })
                                            })
                                        )
                                    )
                                )
                            )
                        ),
                        createElement("div", {"className": "flex-row-item flex-resize"},
                            createElement(Dbm.react.form.Link, {"value": Dbm.react.source.item("properties.value")})
                        )
                    )
                    
                )
            ),
        );
        let block = registerBlock("content/buttons", "Buttons", createElement(Dbm.react.blocks.content.Buttons), editor, {}, {"buttons": true});
    }

    Dbm.react.blocks.content.PageTitleHeader_static.registerBlock();
    Dbm.react.blocks.content.PageTitleHeader_static.registerBlockEditor();

    registerRichText("preamble", "Preamble");

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/title");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Title, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/content");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Content, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/richDescription");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.RichDescription, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/nameWithTranslations");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Name, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/name");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Field, {"label": "Name", "fieldName": "name"}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/link");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Link, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/visibility");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Visibility, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/url");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Url, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/identifier");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Identifier, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/linkedPage");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.LinkedPage, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/question");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Question, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/pageRepresentation");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.PageRepresentation, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/mainImage");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.MainImage, {}));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/user/role");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.SingleRelation, {
            "label": "Role",
            "direction": "in",
            "relationType": "for",
            "objectType": "type/userRole",
            encoding: "identifier",
            nameField: "identifier"
        }));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/language");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.SingleRelation, {
            "label": "Language",
            "direction": "in",
            "relationType": "for",
            "objectType": "language",
            encoding: "name",
            nameField: "name"
        }));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/menuItems");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.HierarchyOrderedRelationsList, {
            "label": "Menu items",
            "direction": "in",
            "relationType": "in",
            "objectType": "menuItem",
            "orderFieldName": "order"
        },
        createElement("div", {"className": ""}, 
            createElement(Dbm.react.admin.EditObject, {"item": Dbm.react.source.item()},
                createElement("div", {"className": "flex-row small-item-spacing halfs"},
                    createElement("div", {"className": "flex-row-item"},
                        createElement(Dbm.react.admin.editorsgroup.EditField, {fieldName: "label"},
                            createElement(Dbm.react.form.FormField, {"placeholder": "Label", "value": Dbm.react.source.contextVariable("valueEditor.editValue.value"), className: "standard-field standard-field-padding full-width"})
                        )
                    ),
                    createElement("div", {"className": "flex-row-item"},
                        createElement(Dbm.react.admin.editorsgroup.EditField, {fieldName: "link"},
                            createElement(Dbm.react.admin.editorsgroup.EditPartOfObject, {"value": Dbm.react.source.contextVariable("valueEditor.editValue.value"), path: "url"},
                                createElement(Dbm.react.form.FormField, {"placeholder": "Url", "value": Dbm.react.source.contextVariable("value"), className: "standard-field standard-field-padding full-width"})
                            )
                        )
                    )
                )
                
            )
        )
        ));
    }

    {
        let itemEditor = Dbm.getInstance().repository.getItem("admin/itemEditors/menuLocation/menu");
        itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.SingleRelation, {
            "label": "Menu",
            "direction": "in",
            "relationType": "at",
            "objectType": "menu",
            encoding: "name",
            nameField: "name"
        }));
    }
    
    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/page");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/title"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/url"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/content"));
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/contentBlock");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/content"));
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/helpSection");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/question"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/title"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/richDescription"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/linkedPage"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/link"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/visibility"));
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/type");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/identifier"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/pageRepresentation"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/mainImage"));
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/user");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/user/role"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/pageRepresentation"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/mainImage"));
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/group/translationGroup");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/group");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/menu");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/language"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/menuItems"));
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/menuLocation");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/identifier"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/menuLocation/menu"));
        
        objectTypeEditor.editors = newArray;
    }


    let admin = Dbm.getInstance().repository.getItem("admin");
    admin.requireProperty("pageEditors", []);

    let pageEditors = [].concat(admin.pageEditors);

    {
        let newEditor = Dbm.getInstance().repository.getItem("admin/pageEditors/linkPreviews");
        newEditor.setValue("element", React.createElement(Dbm.react.admin.pageeditors.LinkPreviews));
        pageEditors.push(newEditor);
    }

    {
        let newEditor = Dbm.getInstance().repository.getItem("admin/pageEditors/helpSections");
        newEditor.setValue("element", React.createElement(Dbm.react.admin.pageeditors.HelpSections));
        pageEditors.push(newEditor);
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/emailTemplate");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/identifier"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/title"));

        {
            let itemEditor = new Dbm.repository.Item();
            itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.RichTextFieldWithTranslations, {"label": "Content", "fieldName": "content"}));
            newArray.push(itemEditor);
        }
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/textMessageTemplate");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/name"));
        newArray.push(Dbm.getInstance().repository.getItem("admin/itemEditors/identifier"));

        {
            let itemEditor = new Dbm.repository.Item();
            itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.TextAreaField, {"label": "Content", "fieldName": "content"}));
            newArray.push(itemEditor);
        }
        
        objectTypeEditor.editors = newArray;
    }

    {
        let objectTypeEditor = Dbm.getInstance().repository.getItem("admin/objectTypeEditors/group/reviewGroup");
        if(!objectTypeEditor.editors) {
            objectTypeEditor.setValue("editors", []);
        }

        let newArray = [].concat(objectTypeEditor.editors);

        {
            let itemEditor = new Dbm.repository.Item();
            itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.HierarchyOrderedRelationsList,
                {
                    "label": "Reviews",
                    "direction": "in",
                    "relationType": "in",
                    "objectType": "groupItem",
                    "orderFieldName": "order",
                    "depthLimit": 0
                },
                createElement("div", {"className": ""}, 
                    createElement(Dbm.react.admin.EditObject, {"item": Dbm.react.source.item()},
                        createElement("div", {"className": "flex-row small-item-spacing"},
                            createElement("div", {"className": "flex-row-item flex-resize"},
                                createElement(Dbm.react.admin.objects.itemeditors.SingleRelation, {
                                    "direction": "out",
                                    "relationType": "for",
                                    "objectType": "review",
                                    encoding: "name",
                                    nameField: "name"
                                })
                            )
                        )
                        
                    )
                )
            ));
            newArray.push(itemEditor);
        }
        
        objectTypeEditor.editors = newArray;
    }

    admin.pageEditors = pageEditors;

    {
        let elementItem = Dbm.getRepositoryItem("linkListCard");
        elementItem.setValue("element", React.createElement(Dbm.react.blocks.content.LinkListCard));
    }
}

export const registerEcommerceEditors = function() {
    {
        let objectTypeEditor = Dbm.repository.admin.getObjectTypeEditor("product");
        objectTypeEditor.addToArray("editors", Dbm.getRepositoryItem("admin/itemEditors/name"));
        objectTypeEditor.addToArray("editors", Dbm.getRepositoryItem("admin/itemEditors/title"));

        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Price group", "out:in:priceGroup"));
    }

    {
        let objectTypeEditor = Dbm.repository.admin.getObjectTypeEditor("priceGroup");
        objectTypeEditor.addToArray("editors", Dbm.getRepositoryItem("admin/itemEditors/name"));

        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Regular price", "in:for/regularPrice:price"));
        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Offer", "in:for/offer:price"));

        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Tax", "out:in:group/tax"));
        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Recurring", "in:for:interval"));
        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Recurring offers", "in:for:group/recurringOffer"));
    }

    {
        let objectTypeEditor = Dbm.repository.admin.getObjectTypeEditor("price");

        {
            let itemEditor = new Dbm.repository.Item();
            itemEditor.setValue("element", createElement(Dbm.react.admin.objects.itemeditors.Field, {"label": "Total", "fieldName": "total"}));
            objectTypeEditor.addToArray("editors", itemEditor);
        }

        Dbm.repository.admin.addElementToObjectTypeEditor(objectTypeEditor, Dbm.react.admin.objects.itemeditors.singleRelationElement("Offer", "in:for:priceOffer"));
    }

    {
        let objectTypeEditor = Dbm.repository.admin.getObjectTypeEditor("priceOffer");
        objectTypeEditor.addToArray("editors", Dbm.getRepositoryItem("admin/itemEditors/name"));
        objectTypeEditor.addToArray("editors", Dbm.getRepositoryItem("admin/itemEditors/title"));
    }
}