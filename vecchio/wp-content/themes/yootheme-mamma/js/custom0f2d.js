// ------------------------------------------------
// UI / UX FIXES
// ------------------------------------------------
// FIX INPUT STYLE 
jQuery(window).load(function(){
	console.log("window loaded ");
	jQuery(".wpcf7-quiz").each(function(){
		jQuery(this).addClass("uk-input");
	});
});
// FIX CHECKBOX STYLE 
jQuery(document).ready(function (){
	jQuery('input[type="checkbox"]').addClass("uk-checkbox");
});


// ------------------------------------------------
// IUBENDA POLICIES LINKS POPUP
// ------------------------------------------------
jQuery(window).load(function(){
	if(jQuery(".privacy-links").length){
		jQuery(".privacy-links a").each(function(){
			if(jQuery(this).attr("href").toLowerCase().indexOf("iubenda") >= 0){
				jQuery(this).addClass("iubenda-nostyle no-brand iubenda-noiframe iubenda-embed iubenda-noiframe");
			}
		});
	}	
});


// ------------------------------------------------
// REVIEWS STAR FIX
// ------------------------------------------------
// CONFIG
var starFull = "wp-content/uploads/sites/29/2022/11/star-full.png";
var starEmpty = "wp-content/uploads/sites/29/2022/11/star-empty.png";
// CODE
jQuery(document).ready(function(){
	if(jQuery(".punteggio-recensioni").length){
		jQuery(".punteggio-recensioni .el-meta").each(function(){
			if(jQuery(this).text().slice(0,1) == "1"){
				jQuery(this).html('<img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/>');
			}else if(jQuery(this).text().slice(0,1) == "2"){
				jQuery(this).html('<img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/>');
			}else if(jQuery(this).text().slice(0,1) == "3"){
				jQuery(this).html('<img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/>');
			}else if(jQuery(this).text().slice(0,1) == "4"){
				jQuery(this).html('<img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starEmpty + '" class="ps-starz" alt="stella recensione"/>');
			}else if(jQuery(this).text().slice(0,1) == "5"){
				jQuery(this).html('<img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/><img src="' + starFull + '" class="ps-starz" alt="stella recensione"/>');
			}
		});
		jQuery(".punteggio-recensioni .el-item").each(function(){
			//console.log("jQuery(this).text() = " + jQuery(this).text().replace(/\s/g, ''));
			if(jQuery(this).text().replace(/\s/g, '') == ""){
				jQuery(this).parent().remove();
			}
		});
	}
});


// ------------------------------------------------
// BOTTONE AGGIUNTIVO HEADER PRIMA SLIDE FIX
// ------------------------------------------------
jQuery(document).ready(function(){
	if(jQuery("#bottone-aggiuntivo").length){
		jQuery("#bottone-aggiuntivo").appendTo(jQuery("#bottone-aggiuntivo-container")).removeClass("uk-hidden");
	}	
});





// ------------------------------------------------------------------------------------------------
// E-COMMERCE STUFF
// ------------------------------------------------------------------------------------------------
// ------------------------------------------------
// SIDE CART
// ------------------------------------------------
// SIDE CART BUTTON FIX
jQuery(window).load(function(){
	// have to do it like this given that it's dynamically created
	jQuery('body').on({
	   DOMNodeInserted : function(){
		  jQuery(this).find(".xoo-wsc-ft-btn").addClass("uk-button");
	   }
	});
});


// ------------------------------------------------
// POPUP ANTEPRIMA PRODOTTI
// ------------------------------------------------
// Preview Gallery - Overwrite !important width responsive
function resposivePreviewGallery(){
	if(jQuery(window).width() > jQuery(window).height()){
		jQuery(".br_product_preview_hidden .br_product_preview_preview .berocket-woocommerce-product-gallery").attr("style", "width: 50% !important; margin-bottom: 20px !important;");
	}else{
		jQuery(".br_product_preview_hidden .br_product_preview_preview .berocket-woocommerce-product-gallery").attr("style", "width: 100% !important; margin-bottom: 20px !important;");
	}
}

// Preview Gallery - Triggers
jQuery(".br_product_preview_button").on("click", function(){
	resposivePreviewGallery();
});
jQuery(window).resize(function (){
	resposivePreviewGallery();
});

// Preview Container - Overwrite !important css settings of 
jQuery(window).load(function(){
	jQuery(".br_product_preview_hidden .br_product_preview_preview .berocket_preview_content").attr("style", "margin-right: 0px!important; margin-left: 0px!important; margin-bottom: 0px!important; margin-top: 0px!important;");
});

// PREVIEW - MOVE ELEMENT IN CATEGORY GRID VIEW
jQuery(document).ready(function(){
	jQuery(".br_product_preview_block").each(function(){
		var dadz = jQuery(this).parent().parent();
		jQuery(this).appendTo(dadz);
	});
});


// ------------------------------------------------
// IMMAGINE PRODOTTI
// ------------------------------------------------
// MAKE IMAGE'S WIDTH THE MAX HEIGHT
function imgGridFix(){
	var target = jQuery("ul.products>* .woocommerce-loop-product__link>img, ul.products>.product-category>a>img");
	if(target.length){
		target.each(function(){
			jQuery(this).css({
					"margin-top":'inherit',
					"margin-bottom":'20px',
					"max-height":'inherit'
				});
			var larghezzaPadre = jQuery(this).parent().width();
			var larghezzaImg = jQuery(this).width();
			var altezzaImg = jQuery(this).height();
			if ( altezzaImg < larghezzaImg ){
				var margine = (larghezzaPadre - altezzaImg) / 2;
				jQuery(this).css({
					"margin-top":margine,
					"margin-bottom":margine + 20
				});
				}
			else{
				jQuery(this).css("max-height",larghezzaPadre);
				}
		});
	}
}
// TRIGGERS
jQuery(document).ready(function(){
	imgGridFix();
});
jQuery(window).resize(function (){
	imgGridFix();
});
jQuery(window).load(function (){
	imgGridFix();
});



// ------------------------------------------------
// PAGINA PRODOTTO - MOVE ELEMENTS TO ACCORDION
// ------------------------------------------------
jQuery(document).ready(function(){
	/* MOVE META */
	if(jQuery("#ps-info-prodotto").length){
		jQuery("#ps-product-meta").appendTo("#ps-info-prodotto");
	}
	/* MOVE CONTACTS */
	if(jQuery("#ps-product-contact-list").length){
		jQuery("#ps-product-contact-list").appendTo("#ps-product-contacts");
	}
	/* MOVE HOURS */
	if(jQuery("#ps-product-hour-list").length){
		jQuery("#ps-product-hour-list").appendTo("#ps-product-hours");
	}
	/* MOVE GENERAL CHARACTERISTIC */
	if(jQuery("#ps-product-general-desc-origin").length){
		jQuery("#ps-product-general-desc-origin").appendTo("#ps-product-general-desc");
		jQuery("#ps-product-general-title").text(jQuery("#ps-product-general-title-origin").text());
		jQuery("#ps-product-general-container").remove();
	}
});
/* TEMPORARY FIX FOR PHP ERROR IN PRODUCT PAGE FROM PRODUCT PREVIEW PLUGIN UNDER IMAGE GALLERY */
jQuery(function() {
	if (jQuery(".woocommerce-product-gallery").length){
		jQuery(".woocommerce-product-gallery, .woocommerce-product-gallery *")                  // selects the element and all element nodes inside it
			.contents()                                // selects all child nodes including tags, comments and text
			.filter(function() {
			return this.nodeType === Node.TEXT_NODE; // filter text nodes
		}).remove();	// boom!
	};	
});


// ------------------------------------------------
// PAGINA CHECKOUT
// ------------------------------------------------
// FIX WOOCOMMERCE CHECKOUT PROGRESS BAR ON COMPLETED ORDER
jQuery(document).ready(function (){
	if(jQuery("body").hasClass("woocommerce-order-received")){
		jQuery(".uk-progress").attr("value", "100");
		jQuery(".ps-step").html("Step #3 / 3");
	}
});


