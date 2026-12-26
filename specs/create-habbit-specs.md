- for now there is create habbit, so create 2 api one to  post the habbit and another is to fetch all habbit, make good ui , now another api to update the status ok and also another api to update it  so 4 api.

1 -** create habbit **
-> the user interface is ready so make axios.post and pass the due date-time, name , description in payload . Now in backend side, create an endpoint handler named as createHabbit that is going to validate the date with dto, and take the data and store it into the table for habbit and return 201 status that successfully habbit is created .

2-** create habbit ** 
-> you have to fetch all the habbits and show it in the first tab , so the response is gonna be array of objects where each object will be like below : 
{
name : etc,
description : etc,
date-time-due : etc,
created_date-time : etc,
updated_date-time : etc,
status : etc
}

3 - create another api to handle the status ie either completed or reject it, and by default its gonna be pending .

4 - create another api to update the particular api. make sure once the status updation is done, it can't get altered, but once someone edits it and make axios.put again so in that time you can let user choose pending | reject | completed so user can do it again .

5 - Also provide another api to delete that habbit.

6 -  create another middleware to handle the jwt token and embed the date like email and db id into the body so apis can understand who that user is and handle rest .

**SO for these things you need below**
1 - create a table in prisma.scema regarding habit tracking, do create prisma migrate file generation and npx prisma generate as well to let us acccess that table and all necessary prisma command .