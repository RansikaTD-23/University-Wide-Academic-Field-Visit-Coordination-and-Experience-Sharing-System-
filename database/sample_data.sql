USE fieldlog;
-- Sample data only. Every sample account uses the password:  Pass@1234
INSERT INTO faculties (name) VALUES ('Faculty of Applied Sciences'),('Faculty of Technology');
INSERT INTO departments (faculty_id,name) VALUES (1,'Zoology'),(1,'Botany'),(1,'Chemistry'),(2,'Information Technology');
INSERT INTO users (name,email,password_hash,role,department_id) VALUES
 ('Admin User','admin@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','admin',NULL),
 ('Coordinator One','coord1@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','coordinator',NULL),
 ('Coordinator Two','coord2@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','coordinator',NULL),
 ('Student One','s1@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','student',1),
 ('Student Two','s2@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','student',1),
 ('Student Three','s3@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','student',2),
 ('Student Four','s4@sample.lk','$2b$10$s8jnBj0QIWJ9hmwiI1lq5.qRt8GTvYUAuMtMUsHxGR.L7T.dxhChu','student',1);
-- Visit 1: already finished (department only, Zoology). Visit 2: upcoming, whole university.
INSERT INTO field_visits (coordinator_id,title,destination,description,visit_date,visit_time,reg_deadline,max_participants,scope,faculty_id,department_id,status) VALUES
 (2,'Wildlife Park Study Tour','Sample Wildlife Park','Observe wildlife habitats.',DATE_SUB(CURDATE(),INTERVAL 10 DAY),'07:00:00',DATE_SUB(CURDATE(),INTERVAL 20 DAY),40,'department',1,1,'Published'),
 (3,'Tea Factory Visit','Sample Tea Factory','Learn how tea is processed.',DATE_ADD(CURDATE(),INTERVAL 30 DAY),'08:00:00',DATE_ADD(CURDATE(),INTERVAL 20 DAY),3,'university',NULL,NULL,'Published');
INSERT INTO registrations (visit_id,student_id) VALUES (1,4),(1,5);
INSERT INTO announcements (visit_id,title,message,created_by) VALUES (2,'Meeting point','Gather at the main gate at 7:30 AM (sample).',3);
