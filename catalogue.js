// Product catalogue: renders PRODUCTS (see products.js) and handles
// search, filters, sorting, the wishlist and the quick shop window.
(function( $ ) {
	var WISHLIST_KEY = "OnlineShop-wishlist";

	function loadWishlist() {
		try {
			var saved = JSON.parse( localStorage.getItem( WISHLIST_KEY ) );
			return $.isArray( saved ) ? saved : [];
		} catch( e ) {
			return [];
		}
	}

	function formatPrice( price ) {
		return "\u20B9" + price.toLocaleString( "en-IN" );
	}

	function starsHTML( rating ) {
		var html = "";
		for( var i = 1; i <= 5; ++i ) {
			var icon = rating >= i ? "fa-star" : ( rating >= i - 0.5 ? "fa-star-half-o" : "fa-star-o" );
			html += "<i class='fa " + icon + "'></i>\n";
		}
		return html;
	}

	// Price, quantity and "Add to cart" button. jquery.store.js handles the submit.
	function $buyBox( product, id ) {
		var $box = $( "<div class='product-description'>" +
			"<p class='product-price'></p>" +
			"<form class='add-to-cart' action='cart.html'>" +
			"<div><label>Quantity</label>\n<input type='text' class='qty' value='1' inputmode='numeric' /></div>" +
			"<p><input type='submit' value='Add to cart' class='btn' /></p>" +
			"</form></div>" );
		$box.attr( { "data-name": product.name, "data-price": product.price } );
		$box.find( ".product-price" ).text( formatPrice( product.price ) );
		$box.find( "label" ).attr( "for", id );
		$box.find( ".qty" ).attr( { id: id, name: id } );
		return $box;
	}

	function overlayButton( action, title, icon ) {
		return "<button type='button' class='btn btn-secondary' data-action='" + action + "' title='" + title +
			"' aria-label='" + title + "'><i class='fa " + icon + "'></i></button>\n";
	}

	function $card( product, index ) {
		var $col = $( "<div class='col-md-3'>" +
			"<div class='product-top'><img><div class='overlay-right'>" +
			overlayButton( "quick-shop", "Quick Shop", "fa-eye" ) +
			overlayButton( "wishlist", "Add to Wishlist", "fa-heart-o" ) +
			overlayButton( "add", "Add to Cart", "fa-shopping-cart" ) +
			"</div></div>" +
			"<div class='product-bottom text-center'>" + starsHTML( product.rating ) + "<h3></h3></div></div>" );
		$col.find( "img" ).attr( { src: product.image, alt: product.name } );
		$col.find( "h3" ).text( product.name );
		$col.find( ".product-bottom" ).append( $buyBox( product, "qty-" + ( index + 1 ) ) );
		return $col;
	}

	$(function() {
		var $filters = $( "#catalogue-filters" );
		if( !$filters.length ) {
			return;
		}

		var wishlist = loadWishlist();
		var items = $.map( PRODUCTS, function( product, i ) {
			return { product: product, $el: $card( product, i ) };
		});

		var brands = [];
		$.each( PRODUCTS, function( i, product ) {
			if( $.inArray( product.brand, brands ) < 0 ) {
				brands.push( product.brand );
			}
		});
		$.each( brands.sort(), function( i, brand ) {
			$( "<option/>" ).val( brand ).text( brand ).appendTo( "#filter-brand" );
		});

		function showWishlistState( item ) {
			var saved = $.inArray( item.product.name, wishlist ) >= 0;
			var title = saved ? "Remove from Wishlist" : "Add to Wishlist";
			var $button = item.$el.find( "[data-action='wishlist']" );
			$button.attr( { title: title, "aria-label": title } );
			$button.find( ".fa" ).toggleClass( "fa-heart", saved ).toggleClass( "fa-heart-o", !saved );
		}

		function matches( product ) {
			var words = $.trim( $( "#filter-search" ).val() ).toLowerCase().split( /\s+/ );
			var text = ( product.name + " " + product.brand + " " +
				( product.category == "phone" ? "mobile phones" : "laptops" ) ).toLowerCase();
			var category = $( "#filter-category" ).val();
			var brand = $( "#filter-brand" ).val();
			var range = $( "#filter-price" ).val().split( "-" );

			return $.grep( words, function( word ) { return text.indexOf( word ) < 0; } ).length == 0 &&
				( !category || product.category == category ) &&
				( !brand || product.brand == brand ) &&
				product.price >= Number( range[0] ) &&
				( !range[1] || product.price <= Number( range[1] ) ) &&
				( !$( "#filter-wishlist" ).prop( "checked" ) || $.inArray( product.name, wishlist ) >= 0 );
		}

		var comparators = {
			"price-asc": function( a, b ) { return a.product.price - b.product.price; },
			"price-desc": function( a, b ) { return b.product.price - a.product.price; },
			"name": function( a, b ) { return a.product.name.localeCompare( b.product.name ); }
		};

		function render() {
			var visible = $.grep( items, function( item ) { return matches( item.product ); } );
			var compare = comparators[ $( "#filter-sort" ).val() ];
			if( compare ) {
				visible.sort( compare );
			}

			// detach() keeps the quantities that were already typed in
			$.each( items, function( i, item ) { item.$el.detach(); } );
			$( ".catalogue-section" ).each(function() {
				var category = $( this ).data( "category" );
				var $row = $( this ).find( ".row" );
				$.each( visible, function( i, item ) {
					if( item.product.category == category ) {
						$row.append( item.$el );
					}
				});
				this.hidden = !$row.children().length;
			});

			$( "#no-results" ).prop( "hidden", visible.length > 0 );
			$( "#result-count" ).text( "Showing " + visible.length + " of " + items.length + " products" );
		}

		function openQuickShop( product ) {
			$( "#quick-shop-title" ).text( product.name );
			$( "#quick-shop .modal-body" ).empty().append(
				$( "<img>" ).attr( { src: product.image, alt: product.name } ),
				$( "<div/>" ).html( starsHTML( product.rating ) ),
				$buyBox( product, "quick-shop-qty" )
			);
			$( "#quick-shop" ).modal( "show" );
		}

		$.each( items, function( i, item ) {
			showWishlistState( item );
			item.$el.on( "click", "[data-action]", function() {
				var action = $( this ).data( "action" );
				if( action == "add" ) {
					item.$el.find( "form.add-to-cart" ).submit();
				} else if( action == "quick-shop" ) {
					openQuickShop( item.product );
				} else {
					var name = item.product.name;
					var saved = $.inArray( name, wishlist ) >= 0;
					wishlist = saved ? $.grep( wishlist, function( n ) { return n != name; } ) : wishlist.concat( name );
					localStorage.setItem( WISHLIST_KEY, JSON.stringify( wishlist ) );
					showWishlistState( item );
					render();
				}
			});
		});

		$filters.on( "input change", render );
		$filters.on( "submit", function( e ) { e.preventDefault(); } );
		$filters.on( "reset", function() { setTimeout( render, 0 ); } ); // after the browser has cleared the fields
		render();
	});
})( jQuery );
