// Shopping cart and simulated checkout. Everything runs in the browser:
// the cart is kept in localStorage, and the details typed at checkout are kept
// in sessionStorage so they disappear when the tab is closed.
(function( $ ) {
	$.Shop = function( element ) {
		this.$element = $( element );
		this.init();
	};
	
	$.Shop.prototype = {
		init: function() {
		
		    // Properties
		
			this.cartPrefix = "OnlineShop-"; // Prefix for every storage key, because all sites on the same github.io address share one storage
			this.cartName = this.cartPrefix + "cart"; // Cart key in the local storage
			this.detailsName = this.cartPrefix + "details"; // Billing and shipping details key in the session storage
			this.lastOrderName = this.cartPrefix + "last-order"; // Last simulated order key in the session storage
			this.storage = localStorage; // shortcut to the localStorage object
			this.session = sessionStorage; // shortcut to the sessionStorage object
			this.maxQty = 999; // Highest quantity allowed for one product
			
			this.$formCart = this.$element.find( "#shopping-cart" ); // Shopping cart form
			this.$checkoutCart = this.$element.find( "#checkout-cart" ); // Checkout form cart
			this.$checkoutOrderForm = this.$element.find( "#checkout-order-form" ); // Checkout user details form
			this.$shipping = this.$element.find( "#sshipping" ); // Element that displays the shipping rates
			this.$subTotal = this.$element.find( "#stotal" ); // Element that displays the subtotal charges
			this.$userDetails = this.$element.find( "#user-details-content" ); // Element that displays the user information
			this.$placeOrderForm = this.$element.find( "#place-order-form" ); // Simulated order form
			
			this.currency = "&#8377;"; // HTML entity of the currency to be displayed in the layout
			
			// Object containing patterns for form validation
			this.requiredFields = {
				expression: {
					value: /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/
				},
				
				str: {
					value: ""
				},

				pincode: {
					value: /^[1-9][0-9]{5}$/
				}
				
			};
			
			// Method invocation
			
			this.handleAddToCartForm();
			this.handleCheckoutOrderForm();
			this.handleCartForm();
			this.displayCart();
			this.displayUserDetails();
			this.handlePlaceOrder();
			this.handleContactForm();
		},
		
		// Public methods
		
		// Displays the cart on the cart, checkout and order pages
		
		displayCart: function() {
			var self = this;
			var isCartPage = self.$formCart.length > 0;
			if( !isCartPage && !self.$checkoutCart.length ) {
				return;
			}
			
			var items = self._getItems();
			var total = self._total( items );
			var $body = ( isCartPage ? self.$formCart : self.$checkoutCart ).find( "tbody" ).empty();
			
			$.each( items, function( i, item ) {
				var $row = $( "<tr/>" ).data( "product", item.product );
				$( "<td class='pname'/>" ).text( item.product ).appendTo( $row );
				if( isCartPage ) {
					$( "<td class='pqty'/>" ).append(
						$( "<input type='text' class='qty' inputmode='numeric' />" ).val( item.qty ).
						attr( "aria-label", "Quantity of " + item.product )
					).appendTo( $row );
				} else {
					$( "<td class='pqty'/>" ).text( item.qty ).appendTo( $row );
				}
				$( "<td class='pprice'/>" ).html( self._money( item.price ) ).appendTo( $row );
				if( isCartPage ) {
					$( "<td class='pdelete'/>" ).append(
						$( "<a href=''>&times;</a>" ).attr( "aria-label", "Remove " + item.product )
					).appendTo( $row );
				}
				$body.append( $row );
			});
			
			if( isCartPage ) {
				self.$subTotal.html( self._money( total ) );
			} else {
				var shipping = self._calculateShipping( total );
				self.$subTotal.html( self._money( total + shipping ) );
				self.$shipping.html( items.length && shipping == 0 ? "Free" : self._money( shipping ) );
			}
			
			self.$element.find( ".cart-notice" ).remove();
			if( !items.length ) {
				self._notice( "Your cart is empty.", "product.html", "Browse products" ).
				insertAfter( isCartPage ? self.$formCart.find( ".shopping-cart" ) : self.$checkoutCart );
			}
		},
		
		// Updates, empties and removes items from the cart
		
		handleCartForm: function() {
			var self = this;
			if( !self.$formCart.length ) {
				return;
			}
			
			self.$formCart.on( "submit", function( e ) {
				e.preventDefault(); // static hosting: nothing to send the form to
			});
			
			self.$formCart.on( "click", "#empty-cart", function() {
				self._saveItems( [] );
				self.displayCart();
			});
			
			self.$formCart.on( "click", "#update-cart", function() {
				var quantities = {};
				var valid = true;
				self.$formCart.find( ".message" ).remove();
				
				self.$formCart.find( "tbody tr" ).each(function() {
					var $qty = $( this ).find( ".qty" );
					var isZero = /^0+$/.test( $.trim( $qty.val() ) );
					var qty = isZero ? 0 : self._parseQty( $qty.val() );
					if( qty === null ) {
						self._qtyMessage().insertBefore( $qty );
						valid = false;
					}
					quantities[ $( this ).data( "product" ) ] = qty;
				});
				
				if( valid ) {
					// A quantity of 0 removes the item
					self._saveItems( $.grep( self._getItems(), function( item ) {
						if( item.product in quantities ) {
							item.qty = quantities[ item.product ];
						}
						return item.qty > 0;
					}) );
					self.displayCart();
				}
			});
			
			self.$formCart.on( "click", ".pdelete a", function( e ) {
				e.preventDefault();
				var product = $( this ).closest( "tr" ).data( "product" );
				self._saveItems( $.grep( self._getItems(), function( item ) {
					return item.product != product;
				}) );
				self.displayCart();
			});
		},
		
		// Adds items to the shopping cart, then opens the cart page
		
		handleAddToCartForm: function() {
			var self = this;
			$( document ).on( "submit", "form.add-to-cart", function( e ) {
				e.preventDefault();
				var $form = $( this );
				var $product = $form.closest( ".product-description" );
				var $qty = $form.find( ".qty" );
				var qty = self._parseQty( $qty.val() );
				
				$form.find( ".message" ).remove();
				if( qty === null ) {
					self._qtyMessage().insertBefore( $qty.parent() );
					return;
				}
				
				self._addToCart({
					product: $product.attr( "data-name" ),
					price: Number( $product.attr( "data-price" ) ),
					qty: qty
				});
				window.location.href = $form.attr( "action" );
			});
		},
		
		// Handles the checkout form by adding a validation routine and saving user's info into the session storage
		
		handleCheckoutOrderForm: function() {
			var self = this;
			if( self.$checkoutOrderForm.length ) {
				var $sameAsBilling = $( "#same-as-billing" );
				$sameAsBilling.on( "change", function() {
					if( $sameAsBilling.prop( "checked" ) ) {
						$( "#fieldset-shipping" ).slideUp( "normal" );
					} else {
						$( "#fieldset-shipping" ).slideDown( "normal" );
					}
				});
				// The browser can restore a ticked box when the shopper comes back to this page
				$( "#fieldset-shipping" ).toggle( !$sameAsBilling.prop( "checked" ) );
				
				self.$checkoutOrderForm.on( "submit", function( e ) {
					e.preventDefault();
					var $form = $( this );
					var valid = self._validateForm( $form );
					
					if( !self._getItems().length ) {
						$( "<span class='message'/>" ).text( "Your cart is empty. Add a product before you check out." ).
						insertBefore( "#submit-order" );
						valid = false;
					}
					if( valid ) {
						self._saveFormData();
						window.location.href = $form.attr( "action" );
					}
				});
			}
		},
		
		// Displays the user's information
		
		displayUserDetails: function() {
			if( !this.$userDetails.length ) {
				return;
			}
			var details = this._getJSON( this.session, this.detailsName );
			if( !details || !details.billing ) {
				return;
			}
			this.$userDetails.empty();
			if( details.shipping ) {
				this.$userDetails.append(
					this._detailsBlock( "Billing", details.billing ),
					this._detailsBlock( "Shipping", details.shipping ).addClass( "right" )
				);
			} else {
				this.$userDetails.append( this._detailsBlock( "Billing and Shipping", details.billing ) );
			}
		},
		
		// Simulates placing the order: no payment is taken and nothing is sent anywhere
		
		handlePlaceOrder: function() {
			var self = this;
			if( !self.$placeOrderForm.length ) {
				return;
			}
			
			var hasItems = self._getItems().length > 0;
			var hasDetails = self._getJSON( self.session, self.detailsName ) !== null;
			var lastOrder = self._getJSON( self.session, self.lastOrderName );
			
			if( !hasItems && lastOrder ) {
				self._displayConfirmation( lastOrder ); // the page was reloaded after ordering
			} else if( !hasItems ) {
				self.$placeOrderForm.add( "#user-details" ).hide();
			} else if( !hasDetails ) {
				self.$placeOrderForm.hide();
				self.$userDetails.append( self._notice( "Your billing details are missing.", "checkout.html", "Go to checkout" ) );
			}
			
			self.$placeOrderForm.on( "submit", function( e ) {
				e.preventDefault();
				var items = self._getItems();
				if( !items.length ) { // for example, emptied in another tab
					window.location.reload();
					return;
				}
				var total = self._total( items );
				var order = {
					number: "DEMO-" + Date.now().toString( 36 ).toUpperCase(),
					total: total + self._calculateShipping( total )
				};
				self.session.setItem( self.lastOrderName, JSON.stringify( order ) );
				self.session.removeItem( self.detailsName );
				self._saveItems( [] );
				self._displayConfirmation( order );
				window.scrollTo( 0, 0 );
			});
		},
		
		// Simulates the contact form: the message is not sent anywhere
		
		handleContactForm: function() {
			$( ".contact-form" ).on( "submit", function( e ) {
				e.preventDefault();
				$( this ).find( ".alert" ).remove();
				$( "<div class='alert alert-success' role='status'/>" ).
				text( "Thank you! This is a demo site, so your message was not sent to anyone." ).
				prependTo( this );
				this.reset();
			});
		},
		
		// Private methods
		
		// Reads a JSON value from a storage, or null if it is missing or damaged
		
		_getJSON: function( storage, key ) {
			try {
				return JSON.parse( storage.getItem( key ) );
			} catch( e ) {
				return null;
			}
		},
		
		_getItems: function() {
			var cart = this._getJSON( this.storage, this.cartName );
			return cart && $.isArray( cart.items ) ? cart.items : [];
		},
		
		_saveItems: function( items ) {
			this.storage.setItem( this.cartName, JSON.stringify( { items: items } ) );
		},
		
		// Adds an item to the cart, or increases its quantity if it is already there
		
		_addToCart: function( values ) {
			var items = this._getItems();
			var found = false;
			for( var i = 0; i < items.length; ++i ) {
				if( items[i].product == values.product ) {
					items[i].qty = Math.min( items[i].qty + values.qty, this.maxQty );
					found = true;
				}
			}
			if( !found ) {
				items.push( values );
			}
			this._saveItems( items );
		},
		
		_total: function( items ) {
			var total = 0;
			$.each( items, function( i, item ) {
				total += item.price * item.qty;
			});
			return total;
		},
		
		/* Reads a quantity typed by the shopper
		 * @returns Number a whole number from 1 to maxQty, or null if it is not valid
		 */
		
		_parseQty: function( text ) {
			text = $.trim( text );
			var qty = /^\d+$/.test( text ) ? parseInt( text, 10 ) : 0;
			return qty >= 1 && qty <= this.maxQty ? qty : null;
		},
		
		_qtyMessage: function() {
			return $( "<span class='message' role='alert'/>" ).text( "Enter a whole number from 1 to " + this.maxQty );
		},
		
		_notice: function( text, href, linkText ) {
			return $( "<p class='cart-notice'/>" ).text( text + " " ).
				append( $( "<a/>" ).attr( "href", href ).text( linkText ) );
		},
		
		/* Custom shipping rates calculation based on the total amount of the cart
		 * @param total Number the total amount
		 * @returns shipping Number the shipping rates
		 */
		
		_calculateShipping: function( total ) {
			if( total == 0 || total >= 999 ) {
				return 0;
			}
			return 99;
		},

		/* Formats an amount as Indian rupees, e.g. 110000 -> "&#8377; 1,10,000"
		 * @param n Number|String the amount
		 * @returns String the formatted amount
		 */

		_money: function( n ) {
			var num = Number( n ) || 0;
			return this.currency + " " + num.toLocaleString( "en-IN" );
		},
		
		_detailsBlock: function( title, person ) {
			var $list = $( "<ul/>" );
			$.each( [ "name", "email", "city", "address", "zip", "country" ], function( i, field ) {
				$( "<li/>" ).text( person[ field ] ).appendTo( $list );
			});
			return $( "<div class='detail'/>" ).append( $( "<h2/>" ).text( title ), $list );
		},
		
		_displayConfirmation: function( order ) {
			var $box = $( "<div class='alert alert-success text-center' role='status'/>" ).append(
				$( "<p/>" ).append( $( "<strong/>" ).text( "Thank you! Your demo order " + order.number + " has been placed." ) ),
				$( "<p/>" ).html( "Order total: " + this._money( order.total ) ),
				$( "<p/>" ).text( "No payment was taken and nothing will be shipped." ),
				$( "<a href='product.html' class='btn btn-success'/>" ).text( "Continue Shopping" )
			);
			this.$element.find( "#content" ).empty().append( $( "<h1/>" ).text( "Order Confirmed" ), $box );
		},
		
		/* Validates the checkout form
		 * @param form Object the jQuery element of the checkout form
		 * @returns valid Boolean true for success, false for failure
		 */
		
		_validateForm: function( form ) {
			var fields = this.requiredFields;
			var valid = true;
			
			form.find( ".message" ).remove();
			
			this._activeFieldsets( form ).find( ":input" ).each(function() {
				var $input = $( this );
				var type = $input.data( "type" );
				var value = $.trim( $input.val() );
				var ok = true;
				
				if( type == "string" ) {
					ok = value != fields.str.value;
				} else if( type == "pincode" ) {
					ok = fields.pincode.value.test( value );
				} else if( type == "expression" ) {
					ok = fields.expression.value.test( value );
				}
				
				if( !ok ) {
					$( "<span class='message'/>" ).text( $input.data( "message" ) ).insertBefore( $input );
					valid = false;
				}
			});
			
			return valid;
		},
		
		// The shipping fields only count when "Same as Billing" is not ticked
		
		_activeFieldsets: function( form ) {
			return form.find( $( "#same-as-billing" ).prop( "checked" ) ? "#fieldset-billing" : "fieldset" );
		},
		
		// Saves the data entered by the user in the checkout form
		
		_saveFormData: function() {
			function read( prefix ) {
				var person = {};
				$.each( [ "name", "email", "city", "address", "zip", "country" ], function( i, field ) {
					person[ field ] = $.trim( $( "#" + prefix + field ).val() );
				});
				return person;
			}
			
			var details = { billing: read( "" ) };
			if( !$( "#same-as-billing" ).prop( "checked" ) ) {
				details.shipping = read( "s" );
			}
			this.session.setItem( this.detailsName, JSON.stringify( details ) );
		}
	};
	
	$(function() {
		new $.Shop( "#site" );
	});
	
	// Going back can show a stored copy of the page, so reload it to show the current cart
	$( window ).on( "pageshow", function( e ) {
		if( e.originalEvent.persisted ) {
			window.location.reload();
		}
	});

})( jQuery );
