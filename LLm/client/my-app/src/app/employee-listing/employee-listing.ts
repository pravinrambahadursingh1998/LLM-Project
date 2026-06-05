import { Component, OnInit } from '@angular/core';
import { EmployeeService } from '../employee-service';

@Component({
  selector: 'app-employee-listing',
  imports: [],
  templateUrl: './employee-listing.html',
  styleUrl: './employee-listing.css',
  standalone:true
})
export class EmployeeListing implements OnInit {
  getEmployeeList: any []=[];
  constructor(private employeeservice:EmployeeService){

  }
  ngOnInit(): void {
    console.log('employee');
    this.getEmployee()
  }

  getEmployee(){
    this.employeeservice.getEmployees().subscribe(res =>{
      console.log('res21',res);
      if(res.success == true){
        this.getEmployeeList = res.users
      }else{
        this.getEmployeeList = []
      }
    })
  }

}
