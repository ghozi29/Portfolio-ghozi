$(document).ready(function(){

    $('#menu').click(function(){
        const open = this.getAttribute('aria-expanded') === 'false';
        this.setAttribute('aria-expanded', String(open));
        this.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
        $(this).toggleClass('fa-times', open);
        $('.navbar').toggleClass('nav-toggle', open);
    });
});

// disable developer mode
document.onkeydown = function(e) {
  if(e.keyCode == 123) {
     return false;
  }
  if(e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) {
     return false;
  }
  if(e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) {
     return false;
  }
  if(e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) {
     return false;
  }
  if(e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) {
     return false;
  }
}