import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css']
})
export class SearchBarComponent implements OnInit {
  searchInput: string
  @Input() placeholder: string;
  @Output('onkeyup') keyUpEmitter: EventEmitter<any> = new EventEmitter<any>();
  constructor() { }

  ngOnInit() {
  }

  reset() {
    this.searchInput = '';
  }

  onkeyup(val) {
    this.keyUpEmitter.emit(val);
  }
}
